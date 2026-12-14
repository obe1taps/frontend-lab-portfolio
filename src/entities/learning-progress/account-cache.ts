import { accountNamespace } from '@/shared/lib/account-storage'
import { learningStorageKey, type LearningChange, type LearningRecord } from './model'
import { emptySnapshot, type ProgressSnapshot } from './sync-data'

export type ImportJob = { changes: LearningChange[] } | { finished: true }

export function createAccountCache(storage: Storage | undefined, project: string, userId: string) {
  const prefix = `frontend-lab-cloud:v1:${accountNamespace(project, userId)}:`
  const queue = `${prefix}change:`
  const studyQueue = `${prefix}study-change:`
  const studySnapshotKey = `${prefix}study-snapshot`
  const studyImportKey = `${prefix}study-import`

  function read<T>(key: string): T | undefined {
    try {
      const saved = storage?.getItem(key)
      return saved ? JSON.parse(saved) as T : undefined
    } catch {
      return undefined
    }
  }

  function write(key: string, value: unknown) {
    if (!storage) throw new Error('Browser storage unavailable')
    storage.setItem(key, JSON.stringify(value))
  }

  return {
    owns: (key: string | null) => key === null || key.startsWith(prefix),
    snapshot() {
      const snapshot = read<ProgressSnapshot>(`${prefix}snapshot`) ?? emptySnapshot()
      const study = read<ProgressSnapshot['study']>(studySnapshotKey)
      return study ? { ...snapshot, study } : snapshot
    },
    saveSnapshot({ study, ...snapshot }: ProgressSnapshot) {
      if (Object.keys(study ?? {}).length || read<ProgressSnapshot['study']>(studySnapshotKey)) write(studySnapshotKey, study ?? {})
      write(`${prefix}snapshot`, snapshot)
    },
    legacyRecord() {
      const record = read<{ state?: { record?: LearningRecord } }>(learningStorageKey)?.state?.record
      return record?.readAt && record.bookmarks && record.attempts ? record : undefined
    },
    localOnlyCounts() {
      let drafts = 0
      let interviews = 0
      const attempts = new Set<string>()
      for (let index = 0; storage && index < storage.length; index++) {
        const key = storage.key(index)
        if (key?.startsWith('frontend-lab-practice:v1:local:draft:') && read(key)) drafts++
        const practiceAttempt = key?.match(/^frontend-lab-practice:v1:local:(?:archive-)?attempt:(.+)$/)
        if (key && practiceAttempt?.[1] && read(key)) attempts.add(practiceAttempt[1])
        if (key?.startsWith('frontend-lab-interview:v1:local:') && read(key)) interviews++
      }
      return { drafts, practiceAttempts: attempts.size, interviews }
    },
    importJob: () => read<ImportJob>(studyImportKey) ?? read<ImportJob>(`${prefix}import`),
    importDismissed: () => read<boolean>(`${prefix}offer-dismissed`) === true,
    dismissImport: () => write(`${prefix}offer-dismissed`, true),
    saveImport(job: ImportJob) {
      const personal = 'changes' in job && job.changes.some((change) => change.kind === 'study')
      write(personal || read<ImportJob>(studyImportKey) ? studyImportKey : `${prefix}import`, job)
    },
    enqueue: (change: LearningChange) => write((change.kind === 'study' ? studyQueue : queue) + change.id, change),
    acknowledge(change: LearningChange) {
      storage?.removeItem((change.kind === 'study' ? studyQueue : queue) + change.id)
    },
    pending() {
      const changes: LearningChange[] = []
      for (let index = 0; storage && index < storage.length; index++) {
        const key = storage.key(index)
        if (!key || !(key.startsWith(queue) || key.startsWith(studyQueue))) continue
        const change = read<LearningChange>(key)
        if (change) changes.push(change)
      }
      return changes
    },
  }
}
