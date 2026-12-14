import { BookOpen, ChevronDown, ChevronRight, Clock3, LibraryBig } from 'lucide-react'
import { useId, useState } from 'react'
import { Link, useParams } from 'react-router'
import { findLesson, findModule, modules } from '@/entities/curriculum/catalog'
import { ModuleCard } from '@/entities/curriculum/module-card'
import { useProgress } from '@/entities/learning-progress/model'
import { lessonProgress, summarizeProgress } from '@/entities/learning-progress/selectors'
import { getLessonTasks, practiceTasks } from '@/entities/practice/catalog'
import { practiceCompletion } from '@/entities/practice/selectors'
import { LessonTaskList, PracticeCount } from '@/features/practice/task-progress'
import { BookmarkToggle } from '@/features/study/lesson-actions'
import { usePracticeTracking } from '@/features/study/practice-tracking'
import { paths } from '@/shared/config/paths'
import { CodeBlock } from '@/shared/ui/code-block'
import { DemoBadge } from '@/shared/ui/demo-badge'
import { EmptyState } from '@/shared/ui/empty-state'
import { MissingPage } from '@/shared/ui/missing-page'
import { PageHeader } from '@/shared/ui/page-header'
import { ProgressMeter } from '@/shared/ui/progress-meter'
import { LessonBreadcrumbs, LessonPagination, LessonReader } from '@/widgets/lesson-reader/reader'

export function LearnPage() {
  const record = useProgress((state) => state.record)
  return (
    <div className="page-stack">
      <PageHeader title="Программа обучения" description="От основ JavaScript и вёрстки до подготовки к собеседованиям." />
      <section aria-label="Учебные модули" className="module-grid">
        {modules.map((module) => <ModuleCard key={module.id} module={module} completed={summarizeProgress(record, module.id).read} current={record.currentLesson?.moduleId === module.id} />)}
      </section>
    </div>
  )
}

export function ModulePage() {
  const { moduleId } = useParams()
  const module = findModule(moduleId)
  const tracking = usePracticeTracking()
  const { record, progress } = tracking

  if (!module) return <MissingPage title="Модуль не найден" to={paths.learn} linkLabel="К программе обучения" />

  const { published, read } = summarizeProgress(record, module.id)
  const practice = practiceCompletion(practiceTasks.filter((task) => task.moduleId === module.id), progress)
  return (
    <div className="page-stack">
      <Link className="text-link back-link" to={paths.learn}>Программа обучения</Link>
      <PageHeader title={module.title} description={module.description} />
      {module.id === 'web-tools' && <Link className="text-link" to={paths.module('git-tools')}>Git и инструменты разработки</Link>}
      {module.lessons.length > 0 ? (
        <section className="surface queue-card detail-width study-directory" aria-labelledby="module-topics">
          <div className="queue-heading">
            <h2 className="section-kicker" id="module-topics"><BookOpen size={18} aria-hidden="true" />Темы модуля</h2>
            <div className="module-progress-counts">
              {published > 0 && <span className="study-muted">Прочитано {read} из {published}{published < module.plannedLessons && ` · запланировано ${module.plannedLessons}`}</span>}
              <PracticeCount {...practice} />
            </div>
          </div>
          {published > 0 && <ProgressMeter compact label="Прогресс чтения по модулю" value={read} max={published} />}
          <ol className="queue-list module-lesson-list">
            {module.lessons.map((lesson) => {
              const { readAt, latest } = lessonProgress(record, { moduleId: module.id, lessonId: lesson.id })
              const isCurrent = record.currentLesson?.moduleId === module.id && record.currentLesson.lessonId === lesson.id
              const detail = lesson.status === 'planned' ? 'Материал готовится'
                : lesson.status === 'preview' ? 'Демонстрационный урок'
                  : [`${lesson.durationMinutes} мин`, readAt ? 'Теория прочитана' : 'Теория впереди',
                    latest ? `Тест: ${latest.score}/${latest.total}` : lesson.questions.length && 'Тест не пройден'].filter(Boolean).join(' · ')
              const tasks = getLessonTasks({ moduleId: module.id, lessonId: lesson.id })
              return <ModuleLessonRow key={lesson.id} order={lesson.order} title={lesson.title} detail={detail} current={isCurrent}
                to={paths.lesson(module.id, lesson.id)} tasks={tasks} tracking={tracking} />
            })}
          </ol>
        </section>
      ) : <EmptyState icon={LibraryBig} title="Материал готовится" description="Темы появятся после публикации программы этого модуля." />}
    </div>
  )
}

function ModuleLessonRow({ order, title, detail, current, to, tasks, tracking }: {
  order: number
  title: string
  detail: string
  current: boolean
  to: string
  tasks: ReturnType<typeof getLessonTasks>
  tracking: ReturnType<typeof usePracticeTracking>
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return <li>
    <div className="module-lesson-row">
      <Link className="queue-row" data-current={current || undefined} to={to}>
        <span className="queue-item-icon tone-neutral" aria-hidden="true">{order}</span>
        <span className="queue-item-text">
          <strong>{title}</strong>
          <span className="module-lesson-detail">
            <span>{current && 'Текущий урок · '}{detail}</span>
            <PracticeCount {...practiceCompletion(tasks, tracking.progress)} />
          </span>
        </span>
        <ChevronRight className="queue-chevron" size={16} aria-hidden="true" />
      </Link>
      {tasks.length > 0 && <button className="module-task-toggle" type="button" aria-expanded={open} aria-controls={id}
        aria-label={`Задания урока «${title}»`} onClick={() => setOpen(!open)}>
        <ChevronDown size={18} aria-hidden="true" />
      </button>}
    </div>
    {tasks.length > 0 && <div className="module-task-list" id={id} hidden={!open}>
      {open && <LessonTaskList tasks={tasks} progress={tracking.progress} due={tracking.due} />}
    </div>}
  </li>
}

export function LessonPage() {
  const { moduleId, lessonId } = useParams()
  const module = findModule(moduleId)
  const lesson = findLesson(moduleId, lessonId)

  if (!module || !lesson) return <MissingPage title="Урок не найден" to={module ? paths.module(module.id) : paths.learn} linkLabel={module ? 'К модулю' : 'К программе обучения'} />
  if (lesson.status === 'ready') return <LessonReader key={`${module.id}/${lesson.id}`} module={module} lesson={lesson} />
  if (lesson.status === 'planned') return (
    <div className="page-stack">
      <LessonBreadcrumbs module={module} lesson={lesson} />
      <PageHeader title={lesson.title} description={lesson.description} />
      <EmptyState icon={LibraryBig} title="Материал готовится" description="Теория, тест и задачи появятся здесь после публикации темы." />
      <div className="detail-width"><LessonPagination module={module} lesson={lesson} /></div>
    </div>
  )

  return (
    <div className="page-stack">
      <LessonBreadcrumbs module={module} lesson={lesson} />
      <PageHeader title={lesson.title} action={<BookmarkToggle lesson={{ moduleId: module.id, lessonId: lesson.id }} />} />
      <article className="surface article-panel detail-width">
        <DemoBadge />
        <p className="current-duration"><Clock3 size={15} aria-hidden="true" /> {lesson.durationMinutes} мин</p>
        <p>{lesson.description}</p>
        <h2>Что важно запомнить</h2>
        <ul>{lesson.points.map((point) => <li key={point}>{point}</li>)}</ul>
        <CodeBlock code={lesson.example.code} label={lesson.example.filename} language="xml" />
      </article>
    </div>
  )
}
