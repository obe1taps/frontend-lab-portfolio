import { Check, CloudAlert, HardDrive, RefreshCw, WifiOff } from 'lucide-react'
import { useStore } from 'zustand'
import type { ProgressSync, SyncStatus } from '@/entities/learning-progress/sync'
import { Button } from '@/shared/ui/button'
import { useSyncController } from './context'

const labels = {
  syncing: { label: 'Синхронизация', icon: RefreshCw },
  saved: { label: 'Данные сохранены', icon: Check },
  offline: { label: 'Нет подключения', icon: WifiOff },
  error: { label: 'Ошибка синхронизации', icon: CloudAlert },
  local: { label: 'Демо · в браузере', icon: HardDrive },
} as const

function Status({ value }: { value: SyncStatus | 'local' }) {
  const { label, icon: Icon } = labels[value]
  return <span className="sync-status" role="status">
    <span className="local-icon"><Icon size={16} aria-hidden="true" /></span>
    <span>{label}</span>
  </span>
}

function CloudStatus({ sync }: { sync: ProgressSync }) {
  const value = useStore(sync.state, (state) => state.status)
  return <Status value={value} />
}

export function SyncIndicator() {
  const sync = useSyncController()
  return sync ? <CloudStatus sync={sync} /> : <Status value="local" />
}

function ImportDetails({ sync, banner }: { sync: ProgressSync; banner: boolean }) {
  const { migration, offerDismissed, status, cacheError } = useStore(sync.state)
  if (banner && (migration === 'none' || offerDismissed)) return null
  const { drafts, practiceAttempts, interviews } = sync.importSummary
  const localOnly = drafts || practiceAttempts || interviews
    ? <p>В демо этого браузера останутся черновики ({drafts}), попытки практики ({practiceAttempts}) и интервью ({interviews}).</p> : null

  if (migration === 'pending') {
    const message = <p role="status">{status === 'offline' || status === 'error'
      ? 'Перенос ожидает синхронизации. Исходный прогресс сохранён в браузере.'
      : 'Переносим локальный прогресс…'}</p>
    return banner ? <div className="surface account-banner">{message}</div> : <>{message}{localOnly}</>
  }
  if (migration === 'done') {
    const message = <p role="status">Локальный прогресс объединён с данными этого аккаунта.</p>
    return banner ? <div className="surface account-banner">{message}<Button variant="ghost" onClick={sync.dismissOffer}>Закрыть</Button></div> : <>{message}{localOnly}</>
  }
  if (migration !== 'offered') return localOnly

  return <div className={banner ? 'surface account-banner' : 'account-import'}>
    {banner && <h2>Перенести локальный прогресс?</h2>}
    <p>Можно объединить локальный прогресс с данными этого аккаунта.</p>
    <ul className="account-import-summary">
      <li>Завершённые уроки: {sync.importSummary.completions}</li>
      <li>Попытки тестов: {sync.importSummary.attempts}</li>
      <li>Избранное: {sync.importSummary.bookmarks}</li>
      <li>Записи персонального обучения: {sync.importSummary.study}</li>
    </ul>
    {localOnly}
    <div className="account-actions">
      <Button onClick={sync.importLegacy}>Перенести прогресс</Button>
      {banner && <Button variant="ghost" onClick={sync.dismissOffer}>Продолжить без переноса</Button>}
    </div>
    {banner && cacheError && <p className="auth-error" role="alert">Хранилище браузера недоступно. Перенос можно повторить в настройках.</p>}
  </div>
}

export function LegacyImportOffer() {
  const sync = useSyncController()
  return sync ? <ImportDetails sync={sync} banner /> : null
}

export function SyncSettings({ sync }: { sync: ProgressSync }) {
  const { status, cacheError } = useStore(sync.state)
  return <>
    <CloudStatus sync={sync} />
    {cacheError && <p className="auth-error" role="alert">Браузер не смог сохранить данные локально. При отсутствии связи изменения могут потеряться после закрытия страницы.</p>}
    <div className="account-actions">
      <Button variant="outline" disabled={status === 'syncing'} onClick={() => { void sync.sync(true) }}>Повторить синхронизацию</Button>
    </div>
    <ImportDetails sync={sync} banner={false} />
  </>
}
