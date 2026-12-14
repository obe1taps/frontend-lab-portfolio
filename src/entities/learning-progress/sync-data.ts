import { emptyLearningRecord, lessonKey, refFromKey, type LearningChange, type LearningRecord, type QuizAttempt, type StudyChange } from './model'
import { studyKey } from './study-state'

type CurrentChange = { id: string; at: string; lessonKey: string }
type BookmarkChange = Extract<LearningChange, { kind: 'bookmark' }>
type AttemptChange = Extract<LearningChange, { kind: 'attempt' }>

export interface ProgressSnapshot {
  current: CurrentChange | null
  completions: Record<string, string>
  bookmarks: Record<string, BookmarkChange>
  attempts: Record<string, AttemptChange>
  study?: Record<string, StudyChange>
}

export function emptySnapshot(): ProgressSnapshot {
  return { current: null, completions: {}, bookmarks: {}, attempts: {} }
}

function compareChange(a: Pick<CurrentChange, 'at' | 'id'>, b: Pick<CurrentChange, 'at' | 'id'>) {
  return Date.parse(a.at) - Date.parse(b.at) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
}

function compareStudy(a: StudyChange, b: StudyChange) {
  if (a.entry.kind === 'session' && b.entry.kind === 'session') {
    return Number(!!a.entry.finished) - Number(!!b.entry.finished)
      || a.entry.index - b.entry.index || compareChange(a, b)
  }
  if (a.entry.kind === 'plan' && b.entry.kind === 'plan') {
    return Number(!!a.entry.finished) - Number(!!b.entry.finished) || compareChange(a, b)
  }
  return compareChange(a, b)
}

export function mergeChanges(snapshot: ProgressSnapshot, changes: readonly LearningChange[]): ProgressSnapshot {
  const merged = {
    current: snapshot.current, completions: { ...snapshot.completions },
    bookmarks: { ...snapshot.bookmarks }, attempts: { ...snapshot.attempts }, study: { ...snapshot.study },
  }
  for (const change of changes) {
    if (change.kind === 'study') {
      const previous = merged.study[change.key]
      if (!previous || compareStudy(change, previous) > 0) merged.study[change.key] = change
      continue
    }
    const key = change.lessonKey
    switch (change.kind) {
      case 'current':
        if (!merged.current || compareChange(change, merged.current) > 0) merged.current = change
        break
      case 'completion': {
        const previous = merged.completions[key]
        if (!previous || Date.parse(change.at) < Date.parse(previous)) merged.completions[key] = change.at
        break
      }
      case 'bookmark': {
        const previous = merged.bookmarks[key]
        if (!previous || compareChange(change, previous) > 0) merged.bookmarks[key] = change
        break
      }
      case 'attempt':
        if (!Object.hasOwn(merged.attempts, change.id)) merged.attempts[change.id] = change
        break
    }
  }
  return merged
}

export function projectRecord(snapshot: ProgressSnapshot): LearningRecord {
  const record = emptyLearningRecord()
  const attempts: Record<string, QuizAttempt[]> = {}
  for (const attempt of Object.values(snapshot.attempts).sort(compareChange)) {
    if (!refFromKey(attempt.lessonKey)) continue
    const history = attempts[attempt.lessonKey] ??= []
    history.push({
      id: attempt.id, submittedAt: attempt.at, answers: attempt.answers,
      score: attempt.score, total: attempt.total, incorrectQuestionIds: attempt.incorrectQuestionIds,
    })
  }

  return {
    ...record,
    currentLesson: snapshot.current ? refFromKey(snapshot.current.lessonKey) : null,
    readAt: snapshot.completions,
    bookmarks: Object.fromEntries(Object.values(snapshot.bookmarks).filter((change) => change.saved).map((change) => [change.lessonKey, change.at])),
    attempts,
    ...(Object.keys(snapshot.study ?? {}).length ? { study: snapshot.study } : {}),
  }
}

export function legacyChanges(record: LearningRecord): LearningChange[] {
  const result: LearningChange[] = []
  const current = record.currentLesson && lessonKey(record.currentLesson)
  if (current && refFromKey(current)) {
    // Zustand v1 never stored when the lesson was opened. Existing cloud position takes priority.
    result.push({ id: '!import-current', kind: 'current', lessonKey: current, at: '1970-01-01T00:00:00.000Z' })
  }

  for (const [key, at] of Object.entries(record.readAt)) {
    if (at && refFromKey(key) && Number.isFinite(Date.parse(at))) result.push({ id: `!read:${key}`, kind: 'completion', lessonKey: key, at })
  }
  for (const [key, at] of Object.entries(record.bookmarks)) {
    if (at && refFromKey(key) && Number.isFinite(Date.parse(at))) result.push({ id: `!bookmark:${key}`, kind: 'bookmark', lessonKey: key, at, saved: true })
  }
  for (const [key, attempts] of Object.entries(record.attempts)) {
    if (!refFromKey(key)) continue
    const duplicates = new Map<string, number>()
    for (const attempt of attempts ?? []) {
      if (!Number.isFinite(Date.parse(attempt.submittedAt))) continue
      const at = new Date(attempt.submittedAt).toISOString()
      const answers = Object.entries(attempt.answers ?? {}).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
      const fingerprint = JSON.stringify([key, at, answers])
      const ordinal = duplicates.get(fingerprint) ?? 0
      duplicates.set(fingerprint, ordinal + 1)
      result.push({
        kind: 'attempt', id: attempt.id ?? `legacy:${fingerprint}:${ordinal}`, lessonKey: key, at,
        answers: Array.isArray(attempt.incorrectQuestionIds) ? attempt.answers ?? {} : {},
        score: attempt.score, total: attempt.total, incorrectQuestionIds: attempt.incorrectQuestionIds ?? [],
      })
    }
  }
  for (const event of Object.values(record.study ?? {})) {
    if (event) result.push({ ...event, kind: 'study', key: studyKey(event.entry) })
  }
  return result
}
