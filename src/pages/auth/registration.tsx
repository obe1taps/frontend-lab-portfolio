import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useStore } from 'zustand'
import { Captcha } from '@/features/auth/captcha'
import { auth } from '@/features/auth/model'
import { emailCooldown, emailLinkError, passwordMinLength, registrationPasswordError, requestConfirmation } from '@/features/auth/registration'
import { registrationEnabled } from '@/shared/api/supabase/config'
import { paths } from '@/shared/config/paths'
import { selectGuestTab } from '@/shared/config/workspace'
import { Button } from '@/shared/ui/button'
import { AuthFrame, EmailInput } from './pages'

export function RegistrationPage() {
  const [email, setEmail] = useState('')
  return <AuthFrame title="Создать аккаунт">
    {registrationEnabled ? email ? <ConfirmationRequest initialEmail={email} sent /> : <RegistrationForm onSent={setEmail} />
      : <p>Публичная регистрация пока закрыта. Демо доступно без аккаунта.</p>}
    <Link className="text-link" to={paths.login}>Войти в аккаунт</Link>
  </AuthFrame>
}

function RegistrationForm({ onSent }: { onSent: (email: string) => void }) {
  const [show, setShow] = useState(false)
  const [token, setToken] = useState('')
  const [challenge, setChallenge] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const busy = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || busy.current) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const invalid = registrationPasswordError(password, String(data.get('confirmation')))
    if (invalid) { setError(invalid); return }
    busy.current = true
    setPending(true)
    setError(null)
    const result = await requestConfirmation(email, token, password)
    busy.current = false
    setPending(false)
    if (!result) { onSent(email); return }
    setToken('')
    setChallenge((times) => times + 1)
    setError(result)
  }

  return <form className="auth-form" onSubmit={submit}>
    <EmailInput />
    <p id="registration-password-hint" className="study-muted">Не менее 12 символов, до 72 байт.</p>
    <label className="auth-field">Пароль<input name="password" type={show ? 'text' : 'password'} autoComplete="new-password" minLength={passwordMinLength} aria-describedby="registration-password-hint" required /></label>
    <label className="auth-field">Подтверждение пароля<input name="confirmation" type={show ? 'text' : 'password'} autoComplete="new-password" required /></label>
    <Button className="auth-password-toggle" variant="ghost" onClick={() => setShow(!show)}>{show ? 'Скрыть пароли' : 'Показать пароли'}</Button>
    <Captcha key={challenge} onToken={setToken} />
    {error && <p role="alert" className="auth-error">{error}</p>}
    <Button type="submit" disabled={pending || !token}>{pending ? 'Создаём аккаунт…' : 'Создать аккаунт'}</Button>
  </form>
}

function ConfirmationRequest({ initialEmail = '', sent = false }: { initialEmail?: string; sent?: boolean }) {
  const [email, setEmail] = useState(initialEmail)
  const [token, setToken] = useState('')
  const [challenge, setChallenge] = useState(0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [waitingUntil, setWaitingUntil] = useState(() => sent ? Date.now() + emailCooldown * 1000 : 0)
  const [now, setNow] = useState(Date.now)
  const [requested, setRequested] = useState(sent)
  const busy = useRef(false)
  const remaining = Math.max(0, Math.ceil((waitingUntil - now) / 1000))

  useEffect(() => {
    if (!remaining) return
    const timer = window.setTimeout(() => setNow(Date.now()), 1000)
    return () => window.clearTimeout(timer)
  }, [remaining, now])

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy.current || !token || Date.now() < waitingUntil) return
    busy.current = true
    setPending(true)
    setError(null)
    const result = await requestConfirmation(email.trim(), token)
    busy.current = false
    setPending(false)
    setToken('')
    setChallenge((times) => times + 1)
    const time = Date.now()
    setNow(time)
    setWaitingUntil(time + emailCooldown * 1000)
    setError(result)
    if (!result) setRequested(true)
  }

  return <form className="auth-form" onSubmit={resend}>
    {requested && <p role="status">Если адрес подходит для подтверждения, на него придёт письмо. Откройте ссылку из письма или войдите, если аккаунт уже подтверждён.</p>}
    <label className="auth-field">Email<input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
    {!remaining && <Captcha key={challenge} onToken={setToken} />}
    {error && <p role="alert" className="auth-error">{error}</p>}
    <Button variant="outline" type="submit" disabled={pending || remaining > 0 || !token}>
      {pending ? 'Отправляем…' : remaining ? `Повторная отправка через ${remaining} с` : 'Отправить письмо повторно'}
    </Button>
  </form>
}

export function ConfirmEmailPage() {
  const session = useStore(auth.state)
  const { search, hash } = useLocation()
  const navigate = useNavigate()
  const error = emailLinkError(search, hash)
  useEffect(() => {
    if (session.mode !== 'signed-in' || error) return
    selectGuestTab(false)
    void navigate(session.recovery ? paths.resetPassword : paths.home, { replace: true })
  }, [error, navigate, session])
  return <AuthFrame title="Подтверждение email">
    {session.mode === 'loading' && !error ? <p role="status">Проверяем ссылку…</p> : <>
      {error ? <p role="alert" className="auth-error">{error}</p> : <p>Откройте ссылку из письма, чтобы подтвердить адрес.</p>}
      {registrationEnabled && <ConfirmationRequest />}
      <Link className="text-link" to={paths.login}>Ко входу</Link>
    </>}
  </AuthFrame>
}
