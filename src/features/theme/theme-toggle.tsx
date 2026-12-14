import { Moon, Sun } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTheme } from './model'

export function ThemeToggle() {
  const theme = useTheme((state) => state.theme)
  const setTheme = useTheme((state) => state.setTheme)
  const isDark = theme === 'dark'
  const label = isDark ? 'Включить светлую тему' : 'Включить тёмную тему'
  const Icon = isDark ? Sun : Moon

  return (
    <Button size="icon" variant="ghost" aria-label={label} title={label} onClick={() => setTheme(isDark ? 'light' : 'dark')}>
      <Icon size={18} aria-hidden="true" />
    </Button>
  )
}
