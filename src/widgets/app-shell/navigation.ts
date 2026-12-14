import {
  BookOpen, Bookmark, ChartNoAxesColumnIncreasing, ClipboardList, CodeXml, LayoutDashboard,
  MessagesSquare, RotateCcw, Settings, type LucideIcon,
} from 'lucide-react'
import { paths } from '@/shared/config/paths'

interface NavigationItem {
  label: string
  to: string
  icon: LucideIcon
}

export const homeLink: NavigationItem = { label: 'Обзор', to: paths.home, icon: LayoutDashboard }

export const learningLinks = [
  { label: 'Программа', to: paths.learn, icon: BookOpen },
  { label: 'Практика', to: paths.practice, icon: CodeXml },
  { label: 'Тесты', to: paths.quiz, icon: ClipboardList },
  { label: 'Повторение', to: paths.review, icon: RotateCcw },
  { label: 'Собеседования', to: paths.interview, icon: MessagesSquare },
] as const satisfies readonly NavigationItem[]

export const personalLinks = [
  { label: 'Прогресс', to: paths.progress, icon: ChartNoAxesColumnIncreasing },
  { label: 'Избранное', to: paths.bookmarks, icon: Bookmark },
] as const satisfies readonly NavigationItem[]

export const settingsLink: NavigationItem = { label: 'Настройки', to: paths.settings, icon: Settings }

export const mobilePrimary = [homeLink, learningLinks[0], learningLinks[1], learningLinks[3]]
export const mobileMore = [learningLinks[2], learningLinks[4], ...personalLinks, settingsLink]
