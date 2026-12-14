import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { interviewRepository } from '@/entities/interview/repository'
import { createInterviewStore } from '@/entities/interview/store'
import { useWorkspaceAccount } from '@/features/auth/workspace-account'
import { supabase, supabaseProject } from '@/shared/api/supabase/client'
import { accountNamespace, browserStorage } from '@/shared/lib/account-storage'
import { Button } from '@/shared/ui/button'

import { InterviewContext, useInterviewStore } from './context'

function StoreScope({ owner, children }: { owner: string; children: ReactNode }) {
  const [store] = useState(() => createInterviewStore({
    owner, namespace: owner !== 'local' && supabaseProject ? accountNamespace(supabaseProject, owner) : 'local',
    storage: browserStorage(), repository: owner !== 'local' && supabase ? interviewRepository(supabase, owner) : undefined,
  }))
  useEffect(() => {
    const stop = store.start()
    const refresh = () => { if (!document.hidden) void store.sync(true) }
    const onStorage = (event: StorageEvent) => store.storageChanged(event.key)
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('offline', store.offline)
    window.addEventListener('storage', onStorage)
    document.addEventListener('visibilitychange', refresh)
    const timer = store.cloud ? window.setInterval(refresh, 60_000) : undefined
    return () => {
      if (timer !== undefined) window.clearInterval(timer)
      stop()
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', store.offline)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [store])
  return <InterviewContext.Provider value={store}>{children}</InterviewContext.Provider>
}

export function InterviewScope({ children }: { children: ReactNode }) {
  const owner = useWorkspaceAccount()?.id ?? 'local'
  return <StoreScope key={owner} owner={owner}>{children}</StoreScope>
}

export function InterviewSaveStatus({ id }: { id?: string }) {
  const store = useInterviewStore()
  const { status, cacheError, entries } = useStore(store.state)
  const entry = id ? entries[id] : undefined
  const pending = entry ? entry.pending : Object.values(entries).some((item) => item.pending)
  const content = cacheError ? 'Браузер не смог сохранить одну из версий. Скопируйте важные ответы перед выходом.'
    : entry?.conflict ? 'Есть конфликт версий на двух устройствах.'
      : status === 'error' ? 'Облако недоступно. Локальные изменения сохранены в браузере.'
        : status === 'offline' ? 'Нет сети. Изменения сохранены в браузере.'
          : status === 'local' ? 'Сессии сохраняются в этом браузере.'
            : pending || status === 'pending' ? 'Ожидает подтверждения облака.'
              : 'Данные интервью синхронизированы.'
  return <div className="interview-sync"><span role="status">{content}</span>
    {status === 'error' && <Button variant="outline" onClick={() => { void store.sync(true) }}>Повторить синхронизацию</Button>}
  </div>
}
