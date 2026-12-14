import type { PracticeStatus } from '@/entities/practice/selectors'

export const practiceStatuses = {
  new: ['Не начато', 'neutral'],
  started: ['В процессе', 'blue'],
  solved: ['Решено', 'green'],
} as const satisfies Record<PracticeStatus, readonly [string, string]>
