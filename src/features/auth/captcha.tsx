import { useEffect, useRef, useState } from 'react'
import { captchaSiteKey } from '@/shared/api/supabase/config'

type Challenge = {
  render: (node: HTMLElement, options: {
    sitekey: string
    callback: (token: string) => void
    'expired-callback': () => void
    'error-callback': () => void
  }) => string
  remove: (id: string) => void
}
type ChallengeWindow = Window & { hcaptcha?: Challenge; frontendLabCaptchaReady?: () => void }
let loading: Promise<Challenge> | undefined

function loadCaptcha() {
  const browser = window as ChallengeWindow
  if (browser.hcaptcha) return Promise.resolve(browser.hcaptcha)
  if (loading) return loading
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    function failed() {
      clearTimeout(timer)
      delete browser.frontendLabCaptchaReady
      script.remove()
      loading = undefined
      reject(new Error('hCaptcha unavailable'))
    }
    const timer = window.setTimeout(failed, 15_000)
    browser.frontendLabCaptchaReady = () => {
      if (!browser.hcaptcha) { failed(); return }
      clearTimeout(timer)
      delete browser.frontendLabCaptchaReady
      resolve(browser.hcaptcha)
    }
    script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=frontendLabCaptchaReady&hl=ru'
    script.async = true
    script.onerror = failed
    document.head.append(script)
  })
  return loading
}

export function Captcha({ onToken }: { onToken: (token: string) => void }) {
  const mount = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!captchaSiteKey) return
    const node = mount.current
    let active = true
    let dispose: (() => void) | undefined
    void loadCaptcha().then((captcha) => {
      if (!active || !node) return
      const id = captcha.render(node, {
        sitekey: captchaSiteKey,
        callback: onToken,
        'expired-callback': () => onToken(''),
        'error-callback': () => { onToken(''); setFailed(true) },
      })
      dispose = () => captcha.remove(id)
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false; dispose?.() }
  }, [attempt, onToken])
  if (!captchaSiteKey) return null
  return <div className="auth-captcha">
    <div ref={mount} />
    {failed && <p role="alert">Проверка безопасности недоступна. <button className="text-link" type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Повторить загрузку</button></p>}
  </div>
}
