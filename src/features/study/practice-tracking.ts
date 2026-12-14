import { useMemo } from 'react'
import { dueReviews } from '@/entities/learning-progress/personal-study'
import { indexPracticeProgress } from '@/entities/practice/selectors'
import { usePersonalStudy } from './personal-data'

export function usePracticeTracking() {
  const { data, record, drafts, practiceAttempts, settings, today } = usePersonalStudy()
  const progress = useMemo(() => indexPracticeProgress(drafts, practiceAttempts), [drafts, practiceAttempts])
  const due = new Set(dueReviews(data, settings, today).flatMap(({ activity }) =>
    activity.kind === 'practice' ? [activity.task.id] : []))
  return { progress, due, record }
}
