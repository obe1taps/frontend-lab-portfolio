import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Theme = 'dark' | 'light'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const themeStorageKey = 'frontend-lab-theme'

export const useTheme = create<ThemeState>()(persist(
  (set) => ({ theme: 'dark', setTheme: (theme) => set({ theme }) }),
  {
    name: themeStorageKey,
    storage: createJSONStorage(() => localStorage),
    partialize: ({ theme }) => ({ theme }),
    merge: (persisted, current) => {
      const theme = (persisted as Partial<ThemeState> | undefined)?.theme
      return theme === 'light' || theme === 'dark' ? { ...current, theme } : current
    },
  },
))

export function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1017' : '#f5f7fb')
}
