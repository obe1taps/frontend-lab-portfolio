import { createStore } from 'zustand/vanilla'
import { createAccountCache, type ImportJob } from './account-cache'
import { learningActions, type LearningChange } from './model'
import type { ProgressRepository } from './supabase-repository'
import { legacyChanges, mergeChanges, projectRecord } from './sync-data'

export type SyncStatus = 'syncing' | 'saved' | 'offline' | 'error'
type ImportStatus = 'none' | 'offered' | 'pending' | 'done'

const batchSize = 40

function isNetworkError(error: unknown) {
  return typeof error === 'object' && error !== null && 'message' in error
    && typeof error.message === 'string' && /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(error.message)
}

export function createProgressSync({
  storage, project, userId, repository, isOnline = () => navigator.onLine,
}: { storage?: Storage; project: string; userId: string; repository: ProgressRepository; isOnline?: () => boolean }) {
  const cache = createAccountCache(storage, project, userId)
  const legacy = cache.legacyRecord()
  const importChanges = legacy ? legacyChanges(legacy) : []
  let job = cache.importJob()
  let snapshot = cache.snapshot()
  let view = snapshot
  const unpersisted = new Map<string, LearningChange>()
  let stopSignal: AbortController | undefined
  let running: Promise<void> | undefined
  let requested = false
  let disposed = false

  const importStatus = (): ImportStatus => job ? ('finished' in job ? 'done' : 'pending') : importChanges.length ? 'offered' : 'none'
  const state = createStore(() => ({
    status: 'syncing' as SyncStatus,
    migration: importStatus(),
    offerDismissed: !!job || cache.importDismissed(),
    cacheError: false,
  }))
  const store = createStore(learningActions(enqueue))

  function durable(action: () => void) {
    try {
      action()
      return true
    } catch {
      state.setState({ cacheError: true })
      return false
    }
  }

  function pending() {
    const changes = new Map(unpersisted)
    for (const change of cache.pending()) changes.set(change.id, change)
    return [...changes.values()]
  }

  function refresh() {
    const migrating = job && 'changes' in job ? job.changes : []
    view = mergeChanges(snapshot, [...migrating, ...pending()])
    store.setState({ record: projectRecord(view) })
  }

  function enqueue(original: LearningChange) {
    if (disposed) return
    const previous = original.kind === 'current' ? view.current : original.kind === 'bookmark' ? view.bookmarks[original.lessonKey]
      : original.kind === 'study' ? view.study?.[original.key] : null
    const last = previous ? Date.parse(previous.at) : -Infinity
    const change = Date.parse(original.at) <= last ? { ...original, at: new Date(last + 1).toISOString() } : original
    if (!durable(() => cache.enqueue(change))) unpersisted.set(change.id, change)
    refresh()
    void sync(true)
  }

  function adoptJob(next: ImportJob) {
    job = next
    state.setState({ migration: importStatus() })
  }

  async function flush(signal: AbortSignal) {
    while (requested && !signal.aborted) {
      requested = false
      if (!isOnline()) {
        state.setState({ status: 'offline' })
        return
      }
      const externalJob = cache.importJob()
      if (externalJob) adoptJob(externalJob)
      const activeJob = job && 'changes' in job ? job : null
      const writes = pending()
      const changes = [...(activeJob?.changes ?? []), ...writes]
      if (changes.length) state.setState({ status: 'syncing' })

      try {
        for (let cursor = 0; cursor < changes.length; cursor += batchSize) {
          await repository.save(changes.slice(cursor, cursor + batchSize), signal)
          if (signal.aborted) return
        }
        const remote = await repository.load(signal)
        if (signal.aborted) return
        snapshot = remote
        let cacheIsDurable = durable(() => cache.saveSnapshot(remote))
        for (const change of writes) {
          unpersisted.delete(change.id)
          cacheIsDurable = durable(() => cache.acknowledge(change)) && cacheIsDurable
        }
        if (activeJob) {
          const finished = { finished: true } as const
          cacheIsDurable = durable(() => cache.saveImport(finished)) && cacheIsDurable
          adoptJob(finished)
        }
        if (cacheIsDurable && !unpersisted.size) state.setState({ cacheError: false })
        refresh()
        if (!requested) state.setState({ status: isOnline() ? 'saved' : 'offline' })
      } catch (error) {
        if (signal.aborted) return
        state.setState({ status: isOnline() && !isNetworkError(error) ? 'error' : 'offline' })
        return
      }
    }
  }

  function sync(showLoading = false) {
    if (!stopSignal) return Promise.resolve()
    requested = true
    if (showLoading && isOnline()) state.setState({ status: 'syncing' })
    if (!running) {
      const { signal } = stopSignal
      running = flush(signal).finally(() => { if (!signal.aborted) running = undefined })
    }
    return running
  }

  refresh()

  return {
    state,
    store,
    sync,
    start() {
      disposed = false
      stopSignal = new AbortController()
      void sync()
      return () => {
        disposed = true
        stopSignal?.abort()
        stopSignal = undefined
        running = undefined
        requested = false
      }
    },
    offline() {
      state.setState({ status: 'offline' })
    },
    onStorage(key: string | null) {
      if (!cache.owns(key)) return
      if (cache.importDismissed() && !state.getState().offerDismissed) state.setState({ offerDismissed: true })
      const incoming = cache.importJob()
      if (incoming) adoptJob(incoming)
      refresh()
      // Only queued changes need an immediate sync. A successful pull also writes the cache.
      if (pending().length || (incoming && 'changes' in incoming)) void sync()
    },
    importLegacy() {
      if (!stopSignal || state.getState().migration !== 'offered') return
      const incoming = { changes: importChanges }
      if (!durable(() => cache.saveImport(incoming))) return
      adoptJob(incoming)
      refresh()
      void sync(true)
    },
    importSummary: {
      ...cache.localOnlyCounts(),
      completions: importChanges.filter(({ kind }) => kind === 'completion').length,
      attempts: importChanges.filter(({ kind }) => kind === 'attempt').length,
      bookmarks: importChanges.filter(({ kind }) => kind === 'bookmark').length,
      study: importChanges.filter(({ kind }) => kind === 'study').length,
    },
    dismissOffer() {
      durable(cache.dismissImport)
      state.setState({ offerDismissed: true })
    },
  }
}

export type ProgressSync = ReturnType<typeof createProgressSync>
