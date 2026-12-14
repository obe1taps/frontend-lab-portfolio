import { supabase } from '@/shared/api/supabase/client'
import { registrationEnabled } from '@/shared/api/supabase/config'
import { paths } from '@/shared/config/paths'

export const passwordMinLength = 12
export const emailCooldown = 60

export function registrationPasswordError(password: string, confirmation: string) {
  if ([...password].length < passwordMinLength) return 'Используйте не менее 12 символов.'
  if (new TextEncoder().encode(password).length > 72) return 'Пароль слишком длинный. Допустимо до 72 байт.'
  return password === confirmation ? null : 'Пароли должны совпадать.'
}

export async function requestConfirmation(email: string, captchaToken: string, password?: string) {
  if (!registrationEnabled || !supabase) return 'Регистрация сейчас закрыта.'
  if (!captchaToken) return 'Завершите проверку безопасности.'
  const options = { emailRedirectTo: new URL(paths.confirmEmail, window.location.origin).href, captchaToken }
  try {
    const result = password === undefined
      ? await supabase.auth.resend({ type: 'signup', email, options })
      : await supabase.auth.signUp({ email, password, options })
    if (result.data && 'session' in result.data && result.data.session) {
      await supabase.auth.signOut({ scope: 'local' })
      return 'Подтверждение почты недоступно. Попробуйте позже.'
    }
    const { error } = result
    if (!error || ['user_already_exists', 'email_exists', 'user_not_found', 'email_not_confirmed'].includes(error.code ?? '')) return null
    if (error.status === 429) return 'Слишком много запросов. Подождите и повторите позже.'
    if (error.code === 'captcha_failed') return 'Пройдите проверку безопасности ещё раз.'
    if (error.code === 'weak_password') return 'Выберите более надёжный пароль.'
    return 'Не удалось обработать запрос. Попробуйте позже.'
  } catch {
    return 'Проверьте подключение и повторите попытку.'
  }
}

export function emailLinkError(search: string, hash: string) {
  const fragment = new URLSearchParams(hash.slice(1))
  const query = new URLSearchParams(search)
  const code = fragment.get('error_code') ?? query.get('error_code')
  if (code === 'otp_expired') return 'Срок действия ссылки истёк или она уже использована. Запросите новое письмо.'
  if (code || fragment.has('error') || query.has('error')) return 'Подтверждение не удалось. Попробуйте войти или запросите новое письмо.'
  return null
}
