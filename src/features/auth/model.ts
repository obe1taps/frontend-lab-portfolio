import { createStore } from 'zustand/vanilla'
import { supabase } from '@/shared/api/supabase/client'

export type Account = { id: string; email: string | null }
export type AccountEvent = 'INITIAL_SESSION' | 'SIGNED_IN' | 'SIGNED_OUT' | 'PASSWORD_RECOVERY' | 'TOKEN_REFRESHED' | 'USER_UPDATED'

type AuthError = { code?: string; status?: number; name?: string }
type AuthResponse = { error: AuthError | null }

export interface AuthGateway {
  subscribe: (listener: (event: AccountEvent, account: Account | null) => void) => () => void
  signIn: (email: string, password: string, captchaToken?: string) => Promise<AuthResponse>
  requestReset: (email: string, redirectTo: string, captchaToken?: string) => Promise<AuthResponse>
  updatePassword: (password: string) => Promise<AuthResponse>
  signOut: () => Promise<AuthResponse>
}

type AuthState = { mode: 'local' | 'loading' | 'signed-out'; account: null; recovery: false }
  | { mode: 'signed-in'; account: Account; recovery: boolean }

type RecoveryMarker = { get: () => string | null; set: (accountId: string | null) => void }
const recoveryKey = 'frontend-lab-password-recovery'

const recoveryMarker: RecoveryMarker = {
  get() {
    try { return sessionStorage.getItem(recoveryKey) } catch { return null }
  },
  set(accountId) {
    try {
      if (accountId) sessionStorage.setItem(recoveryKey, accountId)
      else sessionStorage.removeItem(recoveryKey)
    } catch {
      // Recovery still works in this tab without storage until it is reloaded.
    }
  },
}

export function createAuthController(gateway: AuthGateway | null, marker = recoveryMarker) {
  const state = createStore<AuthState>(() => ({ mode: gateway ? 'loading' : 'local', account: null, recovery: false }))

  async function run(action: (client: AuthGateway) => Promise<AuthResponse>, fallback: string) {
    if (!gateway) return 'Облачный режим не настроен.'
    try {
      const { error } = await action(gateway)
      if (!error) return null
      if (error.code === 'invalid_credentials' || error.code === 'email_not_confirmed') return 'Проверьте email и пароль. Аккаунт должен быть подтверждён.'
      if (error.code === 'weak_password') return 'Выберите более надёжный пароль.'
      if (error.code === 'same_password') return 'Новый пароль должен отличаться от прежнего.'
      if (error.code === 'session_expired' || error.code === 'session_not_found') return 'Сессия истекла. Войдите снова или запросите новую ссылку.'
      if (error.status === 429) return 'Слишком много запросов. Повторите попытку позже.'
      if (error.name === 'AuthRetryableFetchError' || error.status === 0) return 'Проверьте подключение и повторите попытку.'
    } catch {
      return 'Проверьте подключение и повторите попытку.'
    }
    return fallback
  }

  return {
    state,
    start() {
      return gateway?.subscribe((event, account) => {
        if (!account) {
          marker.set(null)
          state.setState({ mode: 'signed-out', account: null, recovery: false })
          return
        }
        if (event === 'PASSWORD_RECOVERY') marker.set(account.id)
        const previous = state.getState()
        const recovery = event === 'PASSWORD_RECOVERY' || marker.get() === account.id
          || (previous.account?.id === account.id && previous.recovery)
        state.setState({ mode: 'signed-in', account, recovery })
      })
    },
    signIn: (email: string, password: string, captchaToken?: string) => run((client) => captchaToken ? client.signIn(email.trim(), password, captchaToken) : client.signIn(email.trim(), password), 'Войти не удалось. Повторите попытку.'),
    requestReset: (email: string, redirectTo: string, captchaToken?: string) => run((client) => captchaToken ? client.requestReset(email.trim(), redirectTo, captchaToken) : client.requestReset(email.trim(), redirectTo), 'Не удалось отправить ссылку. Повторите попытку.'),
    async updatePassword(password: string) {
      const startingState = state.getState()
      if (!startingState.recovery) return 'Запросите новую ссылку для восстановления пароля.'
      const error = await run((client) => client.updatePassword(password), 'Не удалось изменить пароль. Повторите попытку.')
      const current = state.getState()
      if (!error && current.mode === 'signed-in' && current.account.id === startingState.account.id) {
        marker.set(null)
        state.setState({ recovery: false })
      }
      return error
    },
    async signOut() {
      const accountId = state.getState().account?.id
      const error = await run((client) => client.signOut(), 'Не удалось выйти из аккаунта. Повторите попытку.')
      if (!error && state.getState().account?.id === accountId) {
        marker.set(null)
        state.setState({ mode: 'signed-out', account: null, recovery: false })
      }
      return error
    },
  }
}

export type AuthController = ReturnType<typeof createAuthController>

const client = supabase
const gateway: AuthGateway | null = client ? {
  subscribe(listener) {
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'MFA_CHALLENGE_VERIFIED') return
      listener(event, session && !session.user.is_anonymous ? { id: session.user.id, email: session.user.email ?? null } : null)
    })
    return () => data.subscription.unsubscribe()
  },
  signIn: (email, password, captchaToken) => client.auth.signInWithPassword({ email, password, options: { captchaToken } }),
  requestReset: (email, redirectTo, captchaToken) => client.auth.resetPasswordForEmail(email, { redirectTo, captchaToken }),
  updatePassword: (password) => client.auth.updateUser({ password }),
  signOut: () => client.auth.signOut({ scope: 'local' }),
} : null

export const auth = createAuthController(gateway)
const unsubscribe = auth.start()
if (import.meta.hot && unsubscribe) import.meta.hot.dispose(unsubscribe)
