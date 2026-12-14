import { Bookmark, Check } from 'lucide-react'
import type { LessonRef } from '@/entities/curriculum/model'
import { lessonKey, useProgress } from '@/entities/learning-progress/model'
import { formatStudyDate } from '@/entities/learning-progress/selectors'
import { Button } from '@/shared/ui/button'

export function BookmarkToggle({ lesson, iconOnly = false }: { lesson: LessonRef; iconOnly?: boolean }) {
  const saved = useProgress(({ record }) => !!record.bookmarks[lessonKey(lesson)])
  const toggle = useProgress(({ toggleBookmark }) => toggleBookmark)
  const label = saved ? 'Удалить из избранного' : 'Добавить в избранное'

  return (
    <Button variant="outline" size={iconOnly ? 'icon' : 'default'} aria-label={label} aria-pressed={saved} onClick={() => toggle(lesson)}>
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      {!iconOnly && <span>{saved ? 'В избранном' : 'В избранное'}</span>}
    </Button>
  )
}

export function CompleteTheory({ lesson }: { lesson: LessonRef }) {
  const date = useProgress(({ record }) => record.readAt[lessonKey(lesson)])
  const complete = useProgress(({ completeTheory }) => completeTheory)

  return date
    ? <p className="theory-complete" role="status"><Check size={18} aria-hidden="true" />Теория прочитана <time dateTime={date}>{formatStudyDate(date)}</time></p>
    : <Button onClick={() => complete(lesson)}><Check size={17} aria-hidden="true" />Завершить изучение теории</Button>
}
