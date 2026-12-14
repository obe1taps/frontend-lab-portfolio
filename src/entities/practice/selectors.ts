import type { PracticeTask } from './model'
import type { Draft, PracticeAttempt } from './progress'
import { automaticCaseCount } from './execution'
import { getPlaygroundTask } from './playground-catalog'
import { getTypeScriptTask } from './typescript-catalog'

export function newestFirst(a: PracticeAttempt, b: PracticeAttempt) {
  return Date.parse(b.at) - Date.parse(a.at) || b.id.localeCompare(a.id)
}

export function passedAll(attempt: PracticeAttempt) {
  return attempt.mode === 'auto' && attempt.results.length > 0 && attempt.results.every((result) => result.passed)
}

export type PracticeStatus = 'new' | 'started' | 'solved'
export type PracticeDrafts = Readonly<Partial<Record<string, Draft>>>

export function indexPracticeProgress(drafts: PracticeDrafts, attempts: readonly PracticeAttempt[]) {
  const byTask = new Map<string, PracticeAttempt[]>()
  for (const attempt of attempts) {
    const history = byTask.get(attempt.taskId) ?? []
    history.push(attempt)
    byTask.set(attempt.taskId, history)
  }
  const draftTaskIds = new Set<string>()
  for (const [key, draft] of Object.entries(drafts)) {
    if (!draft?.saved && !draft?.pending) continue
    // Repeat drafts share the task ID but retain their own storage keys and revisions.
    const repeat = /^repeat:(.+):\d{4}-\d{2}-\d{2}$/.exec(key)
    draftTaskIds.add(repeat?.[1] ?? key)
  }
  return { byTask, draftTaskIds }
}

export function getPracticeOutcome(task: PracticeTask, progress: ReturnType<typeof indexPracticeProgress>) {
  const history = progress.byTask.get(task.id) ?? []
  const automatic = automaticCaseCount(task) > 0
  const combined = !!(getPlaygroundTask(task.id)?.manual || getTypeScriptTask(task.id)?.manual)
  const completion: 'automatic' | 'manual' | undefined = automatic && !combined && history.some(passedAll) ? 'automatic'
    : history.some(({ mode }) => mode === 'manual') ? 'manual' : undefined
  const status: PracticeStatus = completion ? 'solved' : progress.draftTaskIds.has(task.id) || history.length ? 'started' : 'new'
  return { status, completion, manualRequired: !automatic || combined, history, automatic }
}

export function practiceCompletion(tasks: readonly PracticeTask[], progress: ReturnType<typeof indexPracticeProgress>) {
  return { solved: tasks.filter((task) => getPracticeOutcome(task, progress).status === 'solved').length, total: tasks.length }
}

export function practiceSummary(tasks: readonly PracticeTask[], drafts: PracticeDrafts, attempts: readonly PracticeAttempt[]) {
  const progress = indexPracticeProgress(drafts, attempts)
  const summary = { total: tasks.length, started: 0, automatic: 0, manual: 0, errors: 0, attempts: 0 }
  for (const task of tasks) {
    const { status, completion, history, automatic } = getPracticeOutcome(task, progress)
    const latest = history.reduce<PracticeAttempt | undefined>((latest, item) =>
      !latest || newestFirst(item, latest) < 0 ? item : latest, undefined)
    if (status !== 'new') summary.started++
    if (completion) summary[completion]++
    if (automatic && latest?.mode === 'auto' && latest.results.some((result) => !result.passed && !result.skipped)) summary.errors++
    summary.attempts += history.length
  }
  return summary
}
