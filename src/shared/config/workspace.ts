import { paths } from './paths'

const guestKey = 'frontend-lab-demo-tab'
let guest = false

export function isGuestTab() {
  try { return guest || sessionStorage.getItem(guestKey) === '1' } catch { return guest }
}

export function selectGuestTab(enabled: boolean) {
  guest = enabled
  try {
    if (enabled) sessionStorage.setItem(guestKey, '1')
    else sessionStorage.removeItem(guestKey)
  } catch { /* The choice remains available in this tab until reload. */ }
}

export function workspaceDestination(value: unknown) {
  if (typeof value !== 'string' || /[\\\s]/.test(value)) return paths.home
  if (!value.startsWith('/') || value.startsWith('//')) return paths.home
  const { pathname, search, hash } = new URL(value, 'https://workspace.invalid')
  return /^\/(?:app|learn|practice|quiz|review|interview|progress|bookmarks|settings)(?:\/|$)/.test(pathname)
    ? `${pathname}${search}${hash}` : paths.home
}

export function demoLink(destination: string = paths.home) {
  return `${paths.demo}?to=${encodeURIComponent(destination)}`
}
