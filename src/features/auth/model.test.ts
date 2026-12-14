import { describe, expect, it, vi } from 'vitest'
import { readSupabaseConfig } from '@/shared/api/supabase/client'
import { createAuthController, type AuthGateway } from './model'

const account = { id: 'alice', email: 'alice@example.test' }

function setup() {
  let listener: Parameters<AuthGateway['subscribe']>[0] = () => {}
  let marker: string | null = null
  const gateway = {
    subscribe: vi.fn<AuthGateway['subscribe']>((callback) => { listener = callback; return () => {} }),
    signIn: vi.fn<AuthGateway['signIn']>(async () => ({ error: null })),
    requestReset: vi.fn<AuthGateway['requestReset']>(async () => ({ error: null })),
    updatePassword: vi.fn<AuthGateway['updatePassword']>(async () => ({ error: null })),
    signOut: vi.fn<AuthGateway['signOut']>(async () => ({ error: null })),
  }
  const recovery = { get: () => marker, set: (value: string | null) => { marker = value } }
  const auth = createAuthController(gateway, recovery)
  auth.start()
  return { auth, gateway, recovery, emit: (...args: Parameters<typeof listener>) => listener(...args) }
}

describe('Сессия и настройка Supabase', () => {
  it('работает без конфигурации и не принимает секретные ключи на клиенте', async () => {
    expect(readSupabaseConfig(undefined, undefined)).toBeNull()
    expect(readSupabaseConfig('https://project.supabase.co', 'sb_secret_fake')).toBeNull()
    expect(readSupabaseConfig('http://example.com', 'sb_publishable_test')).toBeNull()
    expect(readSupabaseConfig('http://127.0.0.1:54321/', 'sb_publishable_test')).toEqual({ url: 'http://127.0.0.1:54321', key: 'sb_publishable_test' })
    const auth = createAuthController(null)
    expect(auth.state.getState()).toMatchObject({ mode: 'local', account: null })
    expect(await auth.signIn(account.email, 'test')).toBe('Облачный режим не настроен.')
  })

  it('восстанавливает сессию и очищает аккаунт при выходе', async () => {
    const { auth, gateway, emit } = setup()
    expect(auth.state.getState().mode).toBe('loading')
    emit('INITIAL_SESSION', account)
    expect(auth.state.getState()).toMatchObject({ mode: 'signed-in', account })
    await expect(auth.signOut()).resolves.toBeNull()
    expect(gateway.signOut).toHaveBeenCalledOnce()
    expect(auth.state.getState()).toEqual({ mode: 'signed-out', recovery: false, account: null })
    emit('SIGNED_IN', { id: 'bob', email: 'bob@example.test' })
    expect(auth.state.getState().account?.id).toBe('bob')
    emit('SIGNED_OUT', null)
    expect(auth.state.getState().account).toBeNull()
  })

  it('не сбрасывает аккаунт при неудачном выходе и показывает понятную ошибку входа', async () => {
    const { auth, gateway, emit } = setup()
    gateway.signIn.mockResolvedValueOnce({ error: { code: 'invalid_credentials' } })
    await expect(auth.signIn(` ${account.email} `, 'invalid')).resolves.toMatch(/проверьте email и пароль/i)
    expect(gateway.signIn).toHaveBeenCalledWith(account.email, 'invalid')
    emit('SIGNED_IN', account)
    gateway.signOut.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(auth.signOut()).resolves.toMatch(/подключение/)
    expect(auth.state.getState().account).toEqual(account)
  })

  it('запрашивает письмо и обновляет пароль только в сессии восстановления', async () => {
    const { auth, gateway, recovery, emit } = setup()
    const redirect = 'https://learn.example.test/reset-password'
    expect(await auth.requestReset(account.email, redirect)).toBeNull()
    expect(gateway.requestReset).toHaveBeenCalledWith(account.email, redirect)
    emit('INITIAL_SESSION', account)
    await expect(auth.updatePassword('new password')).resolves.toMatch(/новую ссылку/)
    emit('PASSWORD_RECOVERY', account)
    expect(recovery.get()).toBe(account.id)
    emit('TOKEN_REFRESHED', account)
    expect(auth.state.getState().recovery).toBe(true)
    await expect(auth.updatePassword('new password')).resolves.toBeNull()
    expect(gateway.updatePassword).toHaveBeenCalledOnce()
    expect(auth.state.getState().recovery).toBe(false)
    expect(recovery.get()).toBeNull()
  })
})
