import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from '@/shared/api/supabase/database'
import type { LearningChange, LessonChange } from './model'
import { emptySnapshot, mergeChanges, type ProgressSnapshot } from './sync-data'
import { studyKey, validStudyEntry } from './study-state'

export interface ProgressRepository {
  load: (signal: AbortSignal) => Promise<ProgressSnapshot>
  save: (changes: readonly LearningChange[], signal: AbortSignal) => Promise<void>
}

const pageSize = 250

async function readPages<Row>(
  request: (after: string | null) => PromiseLike<{ data: Row[] | null; error: unknown }>,
  key: (row: Row) => string,
) {
  const rows: Row[] = []
  let after: string | null = null
  for (;;) {
    const { data, error } = await request(after)
    if (error) throw error
    if (!data?.length) return rows
    rows.push(...data)
    const last = data.at(-1)
    if (last === undefined || data.length < pageSize) return rows
    after = key(last)
  }
}

const iso = (at: string) => new Date(at).toISOString()

function serialize(change: LessonChange): Json {
  if (change.kind !== 'attempt') return { ...change }
  return {
    ...change,
    incorrectQuestionIds: [...change.incorrectQuestionIds],
    answers: Object.fromEntries(Object.entries(change.answers).flatMap(([id, choices]) => choices ? [[id, [...choices]]] : [])),
  }
}

export function createSupabaseProgressRepository(client: SupabaseClient<Database>, userId: string): ProgressRepository {
  return {
    async load(signal) {
      const currentQuery = client.from('current_lessons').select('lesson_key,updated_at,change_id').eq('user_id', userId).abortSignal(signal).maybeSingle()
      const [current, completions, bookmarks, attempts, study] = await Promise.all([
        currentQuery,
        readPages((after) => {
          const query = client.from('lesson_completions').select('lesson_key,completed_at').eq('user_id', userId)
          return (after === null ? query : query.gt('lesson_key', after)).order('lesson_key').limit(pageSize).abortSignal(signal)
        }, (row) => row.lesson_key),
        readPages((after) => {
          const query = client.from('lesson_bookmarks').select('lesson_key,saved,updated_at,change_id').eq('user_id', userId)
          return (after === null ? query : query.gt('lesson_key', after)).order('lesson_key').limit(pageSize).abortSignal(signal)
        }, (row) => row.lesson_key),
        readPages((after) => {
          const query = client.from('quiz_attempts').select('attempt_id,lesson_key,submitted_at,score,total,quiz_answers(question_id,choice_indices,is_incorrect)').eq('user_id', userId)
          return (after === null ? query : query.gt('attempt_id', after)).order('attempt_id').limit(pageSize).abortSignal(signal)
        }, (row) => row.attempt_id),
        readPages((after) => {
          const query = client.from('personal_study').select('entry_key,change_id,changed_at,entry').eq('user_id', userId)
          return (after === null ? query : query.gt('entry_key', after)).order('entry_key').limit(pageSize).abortSignal(signal)
        }, (row) => row.entry_key),
      ])
      if (current.error) throw current.error

      const snapshot = emptySnapshot()
      const row = current.data
      if (row) snapshot.current = { lessonKey: row.lesson_key, id: row.change_id, at: iso(row.updated_at) }
      snapshot.completions = Object.fromEntries(completions.map((row) => [row.lesson_key, iso(row.completed_at)]))

      return mergeChanges(snapshot, [
        ...study.flatMap(({ entry_key, change_id, changed_at, entry }) => validStudyEntry(entry) && studyKey(entry) === entry_key
          ? [{ kind: 'study' as const, key: entry_key, id: change_id, at: iso(changed_at), entry }] : []),
        ...bookmarks.map((row) => ({ kind: 'bookmark' as const, lessonKey: row.lesson_key, saved: row.saved, at: iso(row.updated_at), id: row.change_id })),
        ...attempts.map((row) => ({
          kind: 'attempt' as const, id: row.attempt_id, lessonKey: row.lesson_key, at: iso(row.submitted_at), score: row.score, total: row.total,
          answers: Object.fromEntries(row.quiz_answers.map((answer) => [answer.question_id, answer.choice_indices])),
          incorrectQuestionIds: row.quiz_answers.filter((answer) => answer.is_incorrect).map((answer) => answer.question_id).sort(),
        })),
      ])
    },
    async save(changes, signal) {
      const lessons = changes.filter((change) => change.kind !== 'study')
      const study = changes.filter((change) => change.kind === 'study')
      if (lessons.length) {
        const { error } = await client.rpc('apply_learning_changes', { owner_id: userId, changes: lessons.map(serialize) }).abortSignal(signal)
        if (error) throw error
      }
      if (study.length) {
        const { error } = await client.rpc('apply_personal_study_changes', {
          owner_id: userId, changes: study.map((item) => JSON.parse(JSON.stringify(item)) as Json),
        }).abortSignal(signal)
        if (error) throw error
      }
    },
  }
}
