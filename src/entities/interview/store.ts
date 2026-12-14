import { createStore } from 'zustand/vanilla'
import type { InterviewSession } from './model'
import { changeInterview, validSession, type InterviewAction } from './session'

export type RemoteInterview = { revision: string; session: InterviewSession }
export interface InterviewRepository {
  load: (signal: AbortSignal) => Promise<RemoteInterview[]>
  save: (operation: RemoteInterview, base: string | null, signal: AbortSignal) => Promise<RemoteInterview>
}

export interface CachedInterview extends RemoteInterview {
  base: string | null
  pending?: boolean
  conflict?: RemoteInterview
}

type StoreState = {
  entries: Record<string, CachedInterview>
  status: 'local' | 'pending' | 'saved' | 'offline' | 'error'
  cacheError: boolean
}

export function createInterviewStore({ owner, namespace, storage, repository, online = () => navigator.onLine, now = Date.now, debounce = 500 }: {
  owner: string
  namespace: string
  storage?: Storage
  repository?: InterviewRepository
  online?: () => boolean
  now?: () => number
  debounce?: number
}) {
  const prefix = `frontend-lab-interview:v1:${namespace}:`
  function read(key: string): CachedInterview | undefined {
    try {
      const raw = storage?.getItem(key)
      const item = raw ? JSON.parse(raw) as CachedInterview | null : null
      if (!item || typeof item.revision !== 'string' || (item.base !== null && typeof item.base !== 'string')
        || !validSession(item.session, owner) || key !== prefix + item.session.id
        || item.conflict && (typeof item.conflict.revision !== 'string' || !validSession(item.conflict.session, owner)
          || item.conflict.session.id !== item.session.id)) return
      return item
    } catch { return undefined }
  }
  const state = createStore<StoreState>(() => {
    const entries: StoreState['entries'] = {}
    for (let index = 0; index < (storage?.length ?? 0); index++) {
      const key = storage?.key(index)
      if (!key?.startsWith(prefix)) continue
      const item = read(key)
      if (item) entries[item.session.id] = item
    }
    return { entries, status: repository ? 'pending' : 'local', cacheError: false }
  })

  let connection: AbortController | undefined
  let running: Promise<void> | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let refreshRequested = false
  let requested = false

  function persist(item: CachedInterview, requireStorage = false) {
    const id = item.session.id
    try {
      if (!storage) throw new Error('Без доступа к хранилищу браузера.')
      storage.setItem(prefix + id, JSON.stringify(item))
    } catch {
      state.setState({ cacheError: true })
      if (requireStorage) return false
    }
    state.setState(({ entries }) => ({ entries: { ...entries, [id]: item } }))
    return true
  }

  function adopt(remote: RemoteInterview) {
    if (!validSession(remote.session, owner)) return
    const local = state.getState().entries[remote.session.id]
    if (!local?.pending || remote.revision === local.revision) {
      if (local?.pending || local?.revision !== remote.revision) persist({ ...remote, base: remote.revision })
    } else if (remote.revision !== local.base && remote.revision !== local.conflict?.revision) {
      persist({ ...local, conflict: remote })
    }
  }

  async function flush(repo: InterviewRepository, signal: AbortSignal) {
    while (requested && !signal.aborted) {
      requested = false
      if (!online()) { state.setState({ status: 'offline' }); return }
      try {
        if (refreshRequested) {
          refreshRequested = false
          const remote = await repo.load(signal)
          if (signal.aborted) return
          remote.forEach(adopt)
          expireAll()
        }
        for (const snapshot of Object.values(state.getState().entries)) {
          const entry = state.getState().entries[snapshot.session.id]
          if (!entry?.pending || entry.conflict || signal.aborted) continue
          const remote = await repo.save({ revision: entry.revision, session: entry.session }, entry.base, signal)
          if (signal.aborted) return
          const latest = state.getState().entries[entry.session.id]
          if (remote.revision === entry.revision && latest?.revision !== entry.revision && latest?.pending && latest.base === entry.base) {
            persist({ ...latest, base: remote.revision })
          } else {
            adopt(remote)
          }
        }
        const more = Object.values(state.getState().entries).some((item) => item.pending && !item.conflict)
        state.setState({ status: more || requested ? 'pending' : 'saved' })
      } catch {
        if (!signal.aborted) {
          refreshRequested = true
          state.setState({ status: online() ? 'error' : 'offline' })
        }
        return
      }
    }
  }

  function sync(refresh = false) {
    if (!repository || !connection) return Promise.resolve()
    refreshRequested ||= refresh
    requested = true
    if (!running) {
      const { signal } = connection
      running = flush(repository, signal).finally(() => { if (!signal.aborted) running = undefined })
    }
    return running
  }

  function queue() {
    if (!repository) return
    state.setState({ status: online() ? 'pending' : 'offline' })
    clearTimeout(timer)
    timer = setTimeout(() => { void sync() }, debounce)
  }

  function add(session: InterviewSession, requireStorage = false) {
    if (!validSession(session, owner) || state.getState().entries[session.id]) return false
    if (!persist({ session, revision: crypto.randomUUID(), base: null, pending: !!repository }, requireStorage)) return false
    queue()
    return true
  }

  function change(id: string, action: InterviewAction) {
    const item = state.getState().entries[id]
    if (!item || item.conflict) return false
    const session = changeInterview(item.session, action, now())
    if (session === item.session) return true
    if (!validSession(session, owner)) return false
    const requireStorage = action.kind === 'resolve' || action.kind === 'continue' || action.kind === 'finish'
    if (!persist({ ...item, session, revision: crypto.randomUUID(), pending: !!repository }, requireStorage)) return false
    queue()
    return true
  }

  function expireAll() {
    for (const { session } of Object.values(state.getState().entries)) {
      if (session.status === 'active') change(session.id, { kind: 'expire' })
    }
  }

  return {
    state, owner, cloud: !!repository, sync, add, change,
    offline() { if (repository) state.setState({ status: 'offline' }) },
    start() {
      connection = new AbortController()
      expireAll()
      void sync(true)
      return () => {
        clearTimeout(timer)
        connection?.abort()
        connection = undefined
        running = undefined
        requested = false
      }
    },
    storageChanged(key: string | null) {
      if (!key?.startsWith(prefix)) return
      const item = read(key)
      if (!item) return
      const current = state.getState().entries[item.session.id]
      if (!current?.pending || current.revision === item.revision || !repository) {
        state.setState(({ entries }) => ({ entries: { ...entries, [item.session.id]: item } }))
      }
    },
    copyConflict(id: string) {
      const item = state.getState().entries[id]
      if (!item?.conflict) return
      const copy = { ...item.session, id: crypto.randomUUID() }
      if (add(copy, true)) return { id: copy.id, previousRevision: item.revision }
    },
    useCloudVersion(id: string, previousRevision?: string) {
      const item = state.getState().entries[id]
      const remote = item?.conflict
      if (remote && (!previousRevision || previousRevision === item.revision)) persist({ ...remote, base: remote.revision })
    },
  }
}

export type InterviewStore = ReturnType<typeof createInterviewStore>
