import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/api/supabase/database'
import type { DraftVersion, PracticeAttempt, PracticeCaseResult, PracticeRepository } from './progress'

type DraftRow = Database['public']['Tables']['practice_drafts']['Row']
type AttemptRow = Omit<Database['public']['Tables']['practice_attempts']['Row'], 'source_snapshot' | 'user_id'>

function draftFromRow(row: DraftRow): DraftVersion {
  return { code: row.source, revision: row.revision, updatedAt: row.updated_at }
}

function attemptFromRow(row: AttemptRow): PracticeAttempt {
  return {
    taskId: row.task_id, id: row.attempt_id, mode: row.mode, at: row.submitted_at,
    results: Array.isArray(row.results) ? row.results as unknown as PracticeCaseResult[] : [],
    ...(row.repeat_day ? { repeatOn: row.repeat_day } : {}),
    ...(row.has_source_snapshot ? { sourceAvailable: true } : {}),
  }
}

const pageSize = 250

async function pages<T>(load: (from: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const result: T[] = []
  for (let from = 0; ; from += pageSize) {
    const page = await load(from)
    if (page.error) throw page.error
    result.push(...(page.data ?? []))
    if ((page.data?.length ?? 0) < pageSize) return result
  }
}

export function createPracticeRepository(client: SupabaseClient<Database>, userId: string): PracticeRepository {
  return {
    async load(signal) {
      const [drafts, attempts] = await Promise.all([
        pages((from) => client.from('practice_drafts').select().eq('user_id', userId).order('task_id').range(from, from + pageSize - 1).abortSignal(signal)),
        pages((from) => client.from('practice_attempts')
          .select('task_id,attempt_id,mode,submitted_at,total,passed,results,repeat_day,has_source_snapshot')
          .eq('user_id', userId).order('attempt_id').range(from, from + pageSize - 1).abortSignal(signal)),
      ])
      return { drafts: Object.fromEntries(drafts.map((row) => [row.task_id, draftFromRow(row)])), attempts: attempts.map(attemptFromRow) }
    },
    async loadAttemptSource(attemptId, signal) {
      const { data, error } = await client.from('practice_attempts').select('source_snapshot')
        .eq('user_id', userId).eq('attempt_id', attemptId).abortSignal(signal).maybeSingle()
      if (error) throw error
      return data?.source_snapshot ?? undefined
    },
    async saveDraft(taskId, draft, signal) {
      const { data, error } = await client.rpc('save_practice_draft', {
        owner_id: userId, task_key: taskId, source_text: draft.code, next_revision: draft.revision, base_revision: draft.base,
      }).abortSignal(signal)
      if (error) throw error
      return data?.[0] ? draftFromRow(data[0]) : undefined
    },
    async saveAttempts(attempts, signal) {
      const { error } = await client.from('practice_attempts').upsert(attempts.map((attempt) => ({
        user_id: userId, task_id: attempt.taskId, attempt_id: attempt.id, mode: attempt.mode, submitted_at: attempt.at,
        total: attempt.results.length, passed: attempt.results.filter((result) => result.passed).length,
        repeat_day: attempt.repeatOn ?? null, source_snapshot: attempt.source ?? null,
        results: attempt.results.map((result) => ({ ...result, error: result.error && { ...result.error } })),
      })), { onConflict: 'user_id,attempt_id', ignoreDuplicates: true }).abortSignal(signal)
      if (error) throw error
    },
  }
}
