import { useEffect, useState, type ReactNode } from 'react'
import { ProgressContext } from '@/entities/learning-progress/context'
import { createSupabaseProgressRepository } from '@/entities/learning-progress/supabase-repository'
import { createProgressSync } from '@/entities/learning-progress/sync'
import { supabase, supabaseProject } from '@/shared/api/supabase/client'
import { browserStorage } from '@/shared/lib/account-storage'
import { SyncContext } from './context'

export function CloudProgressScope({ userId, children }: { userId: string; children: ReactNode }) {
  const [sync] = useState(() => supabase && supabaseProject ? createProgressSync({
    storage: browserStorage(),
    project: supabaseProject,
    userId,
    repository: createSupabaseProgressRepository(supabase, userId),
  }) : null)

  useEffect(() => {
    if (!sync) return
    const stop = sync.start()
    const onOnline = () => { void sync.sync() }
    const onVisible = () => { if (document.visibilityState === 'visible') void sync.sync() }
    const onStorage = (event: StorageEvent) => { sync.onStorage(event.key) }
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', sync.offline)
    window.addEventListener('focus', onOnline)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', onVisible)
    const timer = window.setInterval(onVisible, 30_000)
    return () => {
      stop()
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', sync.offline)
      window.removeEventListener('focus', onOnline)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', onVisible)
      window.clearInterval(timer)
    }
  }, [sync])

  return sync
    ? <SyncContext.Provider value={sync}><ProgressContext.Provider value={sync.store}>{children}</ProgressContext.Provider></SyncContext.Provider>
    : children
}
