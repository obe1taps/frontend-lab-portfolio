import { createStore } from 'zustand/vanilla'
import { accountNamespace } from '@/shared/lib/account-storage'
import { maxSourceLength, type ExecutionError } from '@/shared/lib/code-execution/protocol'
import type { TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'
import { progressId } from '@/entities/learning-progress/model'
import { findPracticeTask } from './catalog'
import { demoWorkbenchTask } from './demo'
import { automaticCaseCount } from './execution'

export interface DraftVersion {
  code: string
  revision: string
  updatedAt: string
}

export interface PendingDraft extends DraftVersion {
  base: string | null
}

export interface Draft {
  saved?: DraftVersion
  pending?: PendingDraft
}

export interface PracticeCaseResult {
  passed: boolean
  actual?: string
  error?: ExecutionError
  mutated: boolean
  aliased?: boolean
  promiseMismatch?: boolean
  draftRevision?: string | null
  typescript?: TypeScriptReport
  skipped?: boolean
}

export interface PracticeAttempt {
  id: string
  taskId: string
  mode: 'auto' | 'manual'
  at: string
  results: readonly PracticeCaseResult[]
  repeatOn?: string
  source?: string
  sourceAvailable?: boolean
}

interface CachedAttempt {
  attempt: PracticeAttempt
  pending: boolean
}

export interface PracticeRepository {
  load: (signal: AbortSignal) => Promise<{ drafts: Record<string, DraftVersion>; attempts: PracticeAttempt[] }>
  saveDraft: (taskId: string, draft: PendingDraft, signal: AbortSignal) => Promise<DraftVersion | undefined>
  saveAttempts: (attempts: readonly PracticeAttempt[], signal: AbortSignal) => Promise<void>
  loadAttemptSource?: (attemptId: string, signal: AbortSignal) => Promise<string | undefined>
}

interface PracticeState {
  drafts: Readonly<Partial<Record<string, Draft>>>
  attempts: Readonly<Partial<Record<string, CachedAttempt>>>
  sync: 'local' | 'pending' | 'saved' | 'offline' | 'error'
  cacheError: boolean
}

export function isDraftConflict(draft: Draft | undefined) {
  return !!draft?.pending && draft.pending.base !== (draft.saved?.revision ?? null)
}

export function repeatDraftKey(taskId: string, day: string) {
  return `repeat:${taskId}:${day}`
}

export function createPracticeProgress({
  storage, repository, namespace, online = () => navigator.onLine, debounce = 800,
}: { storage?: Storage; repository?: PracticeRepository; namespace: string; online?: () => boolean; debounce?: number }) {
  const prefix = `frontend-lab-practice:v1:${namespace}:`
  const draftPrefix = `${prefix}draft:`
  const attemptPrefix = `${prefix}attempt:`
  const archivePrefix = `${prefix}archive-attempt:`
  const isArchive = (attempt: PracticeAttempt) => attempt.source !== undefined || !!attempt.sourceAvailable || !!attempt.repeatOn

  function read<T>(key: string) {
    try {
      const raw = storage?.getItem(key)
      return raw ? JSON.parse(raw) as T : undefined
    } catch { return undefined }
  }

  function readCached<T>(kind: string) {
    const entries: [string, T][] = []
    for (let index = 0; index < (storage?.length ?? 0); index++) {
      const key = storage?.key(index)
      if (!key?.startsWith(kind)) continue
      const value = read<T>(key)
      if (value) entries.push([key.slice(kind.length), value])
    }
    return Object.fromEntries(entries)
  }

  const state = createStore<PracticeState>(() => ({
    drafts: readCached<Draft>(draftPrefix),
    attempts: { ...readCached<CachedAttempt>(attemptPrefix), ...readCached<CachedAttempt>(archivePrefix) },
    sync: repository ? 'pending' : 'local',
    cacheError: false,
  }))

  let controller: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let running: Promise<void> | undefined
  let requested = false

  function write<T>(key: string, value: T) {
    try {
      if (!storage) throw Error('Storage unavailable')
      storage.setItem(key, JSON.stringify(value))
    } catch {
      state.setState({ cacheError: true })
    }
  }

  function updateDraft(taskId: string, draft: Draft) {
    state.setState(({ drafts }) => ({ drafts: { ...drafts, [taskId]: draft } }))
    write(draftPrefix + taskId, draft)
  }

  function updateAttempt(item: CachedAttempt) {
    const key = item.attempt.id
    state.setState(({ attempts }) => ({ attempts: { ...attempts, [key]: item } }))
    write((isArchive(item.attempt) ? archivePrefix : attemptPrefix) + key, item)
  }

  function adoptDraft(taskId: string, saved: DraftVersion | undefined, acknowledged: string | undefined = saved?.revision) {
    const { pending } = state.getState().drafts[taskId] ?? {}
    if (pending?.revision === acknowledged) {
      updateDraft(taskId, { saved })
      return
    }
    updateDraft(taskId, { saved, pending })
  }

  async function flush(repo: PracticeRepository, signal: AbortSignal) {
    while (requested && !signal.aborted) {
      requested = false
      if (!online()) { state.setState({ sync: 'offline' }); return }
      try {
        const remote = await repo.load(signal)
        if (signal.aborted) return
        for (const taskId of new Set([...Object.keys(state.getState().drafts), ...Object.keys(remote.drafts)])) {
          const saved = remote.drafts[taskId]
          if (state.getState().drafts[taskId]?.saved?.revision !== saved?.revision || saved && state.getState().drafts[taskId]?.pending?.revision === saved.revision) {
            adoptDraft(taskId, saved)
          }
        }
        for (const attempt of remote.attempts) {
          const cached = state.getState().attempts[attempt.id]
          if (cached?.pending !== false || !isArchive(cached.attempt) && isArchive(attempt)) {
            const local = cached?.attempt
            const archived = local?.source !== undefined && !attempt.sourceAvailable
              ? { ...attempt, source: local.source, repeatOn: attempt.repeatOn ?? local.repeatOn } : attempt
            updateAttempt({ attempt: archived, pending: false })
          }
        }

        const pendingAttempts = Object.values(state.getState().attempts).flatMap((item) => item?.pending ? [item.attempt] : [])
        for (let offset = 0; offset < pendingAttempts.length; offset += 30) {
          const batch = pendingAttempts.slice(offset, offset + 30)
          await repo.saveAttempts(batch, signal)
          if (signal.aborted) return
          for (const attempt of batch) {
            const archived = repo.loadAttemptSource && attempt.source !== undefined
              ? { ...attempt, source: undefined, sourceAvailable: true } : attempt
            updateAttempt({ attempt: archived, pending: false })
          }
        }

        const drafts = Object.entries(state.getState().drafts)
        for (const [taskId, entry] of drafts) {
          const sent = entry?.pending
          if (!sent || isDraftConflict(entry)) continue
          const saved = await repo.saveDraft(taskId, sent, signal)
          if (signal.aborted) return
          const latest = state.getState().drafts[taskId]?.pending
          if (saved?.revision === sent.revision && latest && latest.revision !== sent.revision && latest.base === sent.base) {
            updateDraft(taskId, { saved, pending: { ...latest, base: saved.revision } })
          } else {
            adoptDraft(taskId, saved)
          }
        }
        const waiting = Object.values(state.getState().drafts).some((draft) => draft?.pending && !isDraftConflict(draft))
        state.setState({ sync: !online() ? 'offline' : waiting || requested ? 'pending' : 'saved' })
      } catch {
        if (!signal.aborted) state.setState({ sync: online() ? 'error' : 'offline' })
        return
      }
    }
  }

  function sync() {
    if (!repository || !controller) return Promise.resolve()
    requested = true
    if (!running) {
      const { signal } = controller
      running = flush(repository, signal).finally(() => { if (!signal.aborted) running = undefined })
    }
    return running
  }

  function schedule(delay = debounce) {
    if (!repository) return
    state.setState({ sync: online() ? 'pending' : 'offline' })
    clearTimeout(timer)
    timer = setTimeout(() => { void sync() }, delay)
  }

  return {
    state,
    cloud: !!repository,
    start() {
      controller = new AbortController()
      void sync()
      return () => {
        clearTimeout(timer)
        controller?.abort()
        controller = undefined
        requested = false
        running = undefined
      }
    },
    sync,
    async attemptSource(attemptId: string, signal: AbortSignal) {
      const cached = state.getState().attempts[attemptId]
      if (!cached) return
      if (cached.attempt.source !== undefined) return cached.attempt.source
      if (!cached.attempt.sourceAvailable) return
      return repository?.loadAttemptSource?.(attemptId, signal)
    },
    storageChanged(key: string | null) {
      if (!key) return
      if (key.startsWith(draftPrefix)) {
        const draft = read<Draft>(key)
        if (draft) state.setState(({ drafts }) => ({ drafts: { ...drafts, [key.slice(draftPrefix.length)]: draft } }))
      } else if (key.startsWith(attemptPrefix) || key.startsWith(archivePrefix)) {
        const item = read<CachedAttempt>(key)
        if (item) {
          const current = state.getState().attempts[item.attempt.id]?.attempt
          if (key.startsWith(archivePrefix) || !current || !isArchive(current)) {
            state.setState(({ attempts }) => ({ attempts: { ...attempts, [item.attempt.id]: item } }))
          }
        }
      }
    },
    edit(taskId: string, code: string) {
      if (code.length > maxSourceLength) return
      const draft = state.getState().drafts[taskId]
      if ((draft?.pending ?? draft?.saved)?.code === code) return
      const version = { code, revision: progressId(), updatedAt: new Date().toISOString() }
      updateDraft(taskId, repository
        ? { saved: draft?.saved, pending: { ...version, base: draft?.pending ? draft.pending.base : draft?.saved?.revision ?? null } }
        : { saved: version })
      schedule()
    },
    resolve(taskId: string, keepLocal: boolean) {
      const draft = state.getState().drafts[taskId]
      if (!draft?.pending || !isDraftConflict(draft)) return
      updateDraft(taskId, keepLocal
        ? { saved: draft.saved, pending: { ...draft.pending, revision: progressId(), base: draft.saved?.revision ?? null } }
        : { saved: draft.saved })
      schedule()
    },
    addAttempt(taskId: string, mode: PracticeAttempt['mode'], results: readonly PracticeCaseResult[], details?: Pick<PracticeAttempt, 'repeatOn' | 'source'>) {
      if (mode === 'auto') {
        const task = taskId === demoWorkbenchTask.id ? demoWorkbenchTask : findPracticeTask(taskId)
        const total = task ? automaticCaseCount(task) : 0
        if (!total || results.length !== total) return
      }
      const timestamp = Object.values(state.getState().attempts).reduce((newest, item) => item?.attempt.taskId === taskId
        ? Math.max(newest, Date.parse(item.attempt.at) + 1) : newest, Date.now())
      const attempt = { id: progressId(), taskId, mode, results, at: new Date(timestamp).toISOString(),
        ...(details?.repeatOn ? { repeatOn: details.repeatOn } : {}),
        ...(details?.source !== undefined && details.source.length <= maxSourceLength ? { source: details.source } : {}),
      }
      updateAttempt({ attempt, pending: !!repository })
      schedule(0)
      return attempt.id
    },
  }
}

export type PracticeProgress = ReturnType<typeof createPracticeProgress>

export function practiceNamespace(project?: string | null, userId?: string) {
  return project && userId ? accountNamespace(project, userId) : 'local'
}
