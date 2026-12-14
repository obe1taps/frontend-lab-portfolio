import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Terminal } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useStore } from 'zustand'
import { auth } from '@/features/auth/model'
import { Captcha } from '@/features/auth/captcha'
import { applyTheme, useTheme } from '@/features/theme/model'
import { ThemeToggle } from '@/features/theme/theme-toggle'
import { paths } from '@/shared/config/paths'
import { captchaSiteKey, registrationEnabled } from '@/shared/api/supabase/config'
import { demoLink, selectGuestTab, workspaceDestination } from '@/shared/config/workspace'
import { Button } from '@/shared/ui/button'

export function AuthFrame({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme((state) => state.theme)
  useEffect(() => { applyTheme(theme) }, [theme])
  useEffect(() => { document.title = `${title} · Frontend Lab` }, [title])

  return <div className="auth-shell">
    <header className="auth-header"><Link to={paths.publicHome} className="brand auth-brand" aria-label="Frontend Lab — главная"><span className="brand-mark"><Terminal size={21} aria-hidden="true" /></span><span>Frontend<span className="brand-lab"> Lab</span></span></Link><ThemeToggle /></header>
    <main className="surface auth-card" aria-labelledby="auth-title">
      <h1 id="auth-title">{title}</h1>
      {children}
      <Link className="text-link auth-demo-link" to={demoLink()}>Продолжить в демо</Link>
    </main>
  </div>
}

export function EmailInput({ autoComplete = 'email' }: { autoComplete?: 'username' | 'email' }) {
  return <label className="auth-field">Email
    <input name="email" type="email" autoComplete={autoComplete} required />
  </label>
}

export function LoginPage() {
  const session = useStore(auth.state)
  const { state } = useLocation()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [captcha, setCaptcha] = useState('')
  const [challenge, setChallenge] = useState(0)
  const busy = useRef(false)
  useEffect(() => {
    if (session.mode !== 'signed-in') return
    selectGuestTab(false)
    void navigate(session.recovery ? paths.resetPassword : workspaceDestination(state?.from), { replace: true })
  }, [navigate, session, state])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current || (captchaSiteKey && !captcha)) return
    busy.current = true
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    setError(await auth.signIn(String(data.get('email')), String(data.get('password')), captcha || undefined))
    setCaptcha('')
    setChallenge((value) => value + 1)
    busy.current = false
    setPending(false)
  }

  if (session.mode === 'local') return <AuthFrame title="Вход"><p>Облачный аккаунт доступен в подключённом окружении.</p></AuthFrame>
  return <AuthFrame title="Вход">
    {session.mode !== 'signed-out' ? <p role="status">Восстанавливаем сессию…</p> : <>
      <p>Войдите в свой аккаунт, чтобы продолжить обучение.</p>
      <form className="auth-form" onSubmit={submit}>
        <EmailInput autoComplete="username" />
        <label className="auth-field">Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
        <Captcha key={challenge} onToken={setCaptcha} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <Button type="submit" disabled={pending || Boolean(captchaSiteKey && !captcha)}>{pending ? 'Входим…' : 'Войти'}</Button>
      </form>
      <Link className="text-link" to={paths.forgotPassword}>Забыли пароль?</Link>
      {registrationEnabled && <Link className="text-link" to={paths.register}>Создать аккаунт</Link>}
    </>}
  </AuthFrame>
}

export function ForgotPasswordPage() {
  const session = useStore(auth.state)
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [captcha, setCaptcha] = useState('')
  const [challenge, setChallenge] = useState(0)
  const busy = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current || (captchaSiteKey && !captcha)) return
    busy.current = true
    const data = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const redirectTo = new URL(paths.resetPassword, window.location.origin).href
    const result = await auth.requestReset(String(data.get('email')), redirectTo, captcha || undefined)
    setError(result)
    setSent(result === null)
    setCaptcha('')
    setChallenge((value) => value + 1)
    busy.current = false
    setPending(false)
  }

  if (session.mode === 'local') return <Navigate to={paths.home} replace />
  if (session.recovery) return <Navigate to={paths.resetPassword} replace />
  return <AuthFrame title="Восстановление пароля">
    {sent ? <p role="status">Если аккаунт существует, на этот адрес отправлена ссылка для смены пароля.</p> : <>
      <p>Укажите email своего аккаунта.</p>
      <form className="auth-form" onSubmit={submit}>
        <EmailInput />
        <Captcha key={challenge} onToken={setCaptcha} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <Button type="submit" disabled={pending || Boolean(captchaSiteKey && !captcha)}>{pending ? 'Отправляем…' : 'Отправить ссылку'}</Button>
      </form>
    </>}
    <Link className="text-link" to={paths.login}>Ко входу</Link>
  </AuthFrame>
}

export function ResetPasswordPage() {
  const session = useStore(auth.state)
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = String(data.get('password'))
    if (password !== data.get('confirmation')) {
      setError('Пароли должны совпадать.')
      return
    }
    setPending(true)
    setError(null)
    const result = await auth.updatePassword(password)
    if (!result) {
      selectGuestTab(false)
      void navigate(paths.settings, { replace: true, state: { passwordChanged: true } })
    }
    else setError(result)
    setPending(false)
  }

  if (session.mode === 'local') return <Navigate to={paths.home} replace />
  return <AuthFrame title="Новый пароль">
    {session.mode === 'loading' ? <p role="status">Проверяем ссылку…</p> : session.recovery
      ? <form className="auth-form" onSubmit={submit}>
        <label className="auth-field">Новый пароль<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
        <label className="auth-field">Повторите пароль<input name="confirmation" type="password" autoComplete="new-password" minLength={6} required /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <Button type="submit" disabled={pending}>{pending ? 'Сохраняем…' : 'Сохранить пароль'}</Button>
      </form>
      : <>
        <p>Для смены пароля откройте действующую ссылку из письма.</p>
        <Link className="text-link" to={paths.forgotPassword}>Запросить новую ссылку</Link>
        <Link className="text-link" to={paths.login}>Ко входу</Link>
      </>}
  </AuthFrame>
}
