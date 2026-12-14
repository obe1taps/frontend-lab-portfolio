import { Navigate, Outlet } from 'react-router'
import { useEffect } from 'react'
import { useStore } from 'zustand'
import { auth } from '@/features/auth/model'
import { WorkspaceAccount } from '@/features/auth/workspace-account'
import { PracticeScope } from '@/features/practice/scope'
import { CloudProgressScope } from '@/features/sync/scope'
import { paths } from '@/shared/config/paths'
import { isGuestTab } from '@/shared/config/workspace'
import { learningStorageKey, learningStore } from '@/entities/learning-progress/model'

function GuestWorkspace() {
  useEffect(() => {
    void learningStore.persist.rehydrate()
    function refresh(event: StorageEvent) {
      if (event.key === learningStorageKey && event.newValue !== null) void learningStore.persist.rehydrate()
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  return <PracticeScope><Outlet /></PracticeScope>
}

export function WorkspaceGate() {
  const session = useStore(auth.state)
  const guest = isGuestTab()
  if (session.recovery) return <Navigate to={paths.resetPassword} replace />
  if (guest || session.mode === 'local' || session.mode === 'signed-out') return <GuestWorkspace />
  if (session.mode === 'loading') {
    return <main className="auth-shell"><p role="status">Восстанавливаем сессию…</p></main>
  }
  if (session.mode !== 'signed-in') return null
  return <WorkspaceAccount.Provider key={session.account.id} value={session.account}>
    <CloudProgressScope userId={session.account.id}>
      <PracticeScope userId={session.account.id}><Outlet /></PracticeScope>
    </CloudProgressScope>
  </WorkspaceAccount.Provider>
}
