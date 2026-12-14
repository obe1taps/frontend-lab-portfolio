export function readSupabaseConfig(urlValue: unknown, keyValue: unknown) {
  if (typeof urlValue !== 'string' || typeof keyValue !== 'string') return null
  const key = keyValue.trim()
  if (!/^sb_publishable_[\w-]+$/.test(key)) return null

  try {
    const url = new URL(urlValue.trim())
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null
    if (url.username || url.password || url.search || url.hash) return null
    return { url: url.href.replace(/\/$/, ''), key }
  } catch {
    return null
  }
}

export const supabaseConfig = readSupabaseConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
export const captchaSiteKey = supabaseConfig ? (import.meta.env.VITE_HCAPTCHA_SITE_KEY as string | undefined)?.trim() || '' : ''
export const registrationEnabled = import.meta.env.VITE_PUBLIC_REGISTRATION === 'true' && Boolean(captchaSiteKey)
