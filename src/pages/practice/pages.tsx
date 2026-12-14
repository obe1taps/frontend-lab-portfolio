import { useState } from 'react'
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router'
import { calendarDay, isCalendarDay } from '@/entities/learning-progress/review-calendar'
import { findPracticeTask } from '@/entities/practice/catalog'
import { demoWorkbenchTask } from '@/entities/practice/demo'
import { paths } from '@/shared/config/paths'
import { MissingPage } from '@/shared/ui/missing-page'
import { PageHeader } from '@/shared/ui/page-header'
import { TaskCatalog } from '@/widgets/practice/task-catalog'
import { PracticeToaster } from '@/widgets/practice/task-toaster'
import { TaskWorkspace } from '@/widgets/practice/workspace'

export function PracticePage() {
  return (
    <div className="page-stack">
      <PageHeader title="Практика" description="Найдите задачу по теме или продолжите начатую." />
      <p className="inline-note practice-catalog-note">На телефоне доступны условия и сохранённый код. Редактор открывается на компьютере.</p>
      <TaskCatalog />
    </div>
  )
}

export function TaskPage() {
  const { taskId } = useParams()
  const { state } = useLocation()
  const [query] = useSearchParams()
  const [interview, setInterview] = useState(false)
  const demo = taskId === demoWorkbenchTask.id
  const task = demo ? demoWorkbenchTask : findPracticeTask(taskId)
  const practiceSearch: string | undefined = state && typeof state.practiceSearch === 'string' && state.practiceSearch.startsWith('?')
    ? state.practiceSearch : undefined
  const repeat = query.get('repeat')
  if (task && !demo && repeat === '1') {
    const today = calendarDay(new Date(), Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
    return <Navigate replace state={state} to={`${paths.task(task.id)}?repeat=${today}`} />
  }
  const repeatOn = !demo && isCalendarDay(repeat) ? repeat : undefined
  return task ? <>
    <PracticeToaster />
    <TaskWorkspace key={`${task.id}:${repeatOn ?? ''}`} task={task} demo={demo} interview={interview} onModeChange={setInterview}
      repeatOn={repeatOn} practiceSearch={practiceSearch} />
  </>
    : <MissingPage title="Задача не найдена" to={paths.practice} linkLabel="К каталогу задач" />
}
