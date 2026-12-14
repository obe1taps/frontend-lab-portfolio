import { useEffect, useState, type ReactNode } from 'react'
import { PracticeContext } from '@/entities/practice/context'
import { createPracticeProgress, practiceNamespace } from '@/entities/practice/progress'
import { createPracticeRepository } from '@/entities/practice/repository'
import { supabase, supabaseProject } from '@/shared/api/supabase/client'
import { browserStorage } from '@/shared/lib/account-storage'

export function PracticeScope({ children, userId }: { children: ReactNode; userId?: string }) {
  const [practice] = useState(() => createPracticeProgress({
    storage: browserStorage(),
    namespace: practiceNamespace(supabaseProject, userId),
    repository: supabase && userId ? createPracticeRepository(supabase, userId) : undefined,
  }))

  useEffect(() => {
    const stop = practice.start()
    const sync = () => { void practice.sync() }
    const visible = () => { if (document.visibilityState === 'visible') sync() }
    const storage = (event: StorageEvent) => practice.storageChanged(event.key)
    window.addEventListener('storage', storage)
    if (practice.cloud) {
      window.addEventListener('online', sync)
      window.addEventListener('offline', sync)
      window.addEventListener('focus', sync)
      document.addEventListener('visibilitychange', visible)
    }
    const timer = practice.cloud ? window.setInterval(visible, 30_000) : undefined
    return () => {
      stop()
      window.clearInterval(timer)
      window.removeEventListener('storage', storage)
      window.removeEventListener('online', sync)
      window.removeEventListener('offline', sync)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [practice])

  return <PracticeContext.Provider value={practice}>{children}</PracticeContext.Provider>
}
