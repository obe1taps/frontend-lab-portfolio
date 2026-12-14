import { useState } from 'react'
import { useLocation } from 'react-router'
import { auth } from '@/features/auth/model'
import { useWorkspaceAccount } from '@/features/auth/workspace-account'
import { useSyncController } from '@/features/sync/context'
import { SyncSettings } from '@/features/sync/status'
import { Button } from '@/shared/ui/button'

export function AccountPanel() {
  const account = useWorkspaceAccount()
  const sync = useSyncController()
  const { state } = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    setError(null)
    setError(await auth.signOut())
    setPending(false)
  }

  return <section className="surface article-panel detail-width account-panel" aria-labelledby="account-heading">
    <h2 id="account-heading">Аккаунт и синхронизация</h2>
    {!account && <p>Демонстрационный режим. Прогресс хранится в этом браузере.</p>}
    {account && <>
      {state?.passwordChanged === true && <p role="status">Пароль обновлён.</p>}
      <p className="account-email">Email аккаунта <strong>{account.email ?? 'не указан'}</strong></p>
      {sync && <SyncSettings sync={sync} />}
      {error && <p className="auth-error" role="alert">{error}</p>}
      <div className="account-actions">
        <Button variant="outline" disabled={pending} onClick={() => { void signOut() }}>{pending ? 'Выходим…' : 'Выйти из аккаунта'}</Button>
      </div>
    </>}
  </section>
}
