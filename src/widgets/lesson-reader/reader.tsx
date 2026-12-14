import { BookOpen, ChevronLeft, ChevronRight, CircleAlert, Clock3, List, Signal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { findLesson } from '@/entities/curriculum/catalog'
import { difficultyLabels, type LearningModule, type Lesson, type ReadyLesson, type TheoryBlock } from '@/entities/curriculum/model'
import { lessonKey, useProgress } from '@/entities/learning-progress/model'
import { getLessonTasks } from '@/entities/practice/catalog'
import { practiceCompletion } from '@/entities/practice/selectors'
import { PlaygroundPreview } from '@/features/practice/playground-preview'
import { LessonTaskList, PracticeCount } from '@/features/practice/task-progress'
import { BookmarkToggle, CompleteTheory } from '@/features/study/lesson-actions'
import { LessonQuiz } from '@/features/study/lesson-quiz'
import { usePracticeTracking } from '@/features/study/practice-tracking'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { CodeBlock } from '@/shared/ui/code-block'
import { InlineCode } from '@/shared/ui/inline-code'
import { PageHeader } from '@/shared/ui/page-header'
import { LayoutDiagram } from './layout-diagram'
import { TypeExample } from './type-example'

export function LessonBreadcrumbs({ module, lesson }: { module: LearningModule; lesson: Lesson }) {
  return (
    <nav className="lesson-crumbs" aria-label="Хлебные крошки">
      <Link to={paths.learn}>Программа</Link><ChevronRight size={15} aria-hidden="true" />
      <Link to={paths.module(module.id)}>{module.title}</Link><ChevronRight size={15} aria-hidden="true" />
      <span aria-current="page">Тема {lesson.order}</span>
    </nav>
  )
}

function TopicsNav({ module }: { module: LearningModule }) {
  const readAt = useProgress(({ record }) => record.readAt)
  return (
    <nav aria-label="Уроки модуля">
      <ol className="reader-navigation">
        {module.lessons.map((topic) => (
          <li key={topic.id}>
            <NavLink end to={paths.lesson(module.id, topic.id)}>
              <span className="reader-order">{topic.order}</span>
              <span>{topic.title}
                {topic.status === 'planned' && <small>Материал готовится</small>}
                {readAt[lessonKey({ moduleId: module.id, lessonId: topic.id })] && <small>Теория прочитана</small>}
              </span>
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function ContentsNav({ lesson }: { lesson: ReadyLesson }) {
  const entries = [
    { id: 'goals', title: 'Цели урока' }, ...lesson.sections,
    { id: 'mistakes', title: 'Частые ошибки' }, { id: 'cheat-sheet', title: 'Шпаргалка' },
    { id: 'quiz', title: 'Самопроверка' }, { id: 'practice', title: 'Практика' },
    { id: 'interview', title: 'Собеседование' }, { id: 'sources', title: 'Документация' },
  ]
  return <nav aria-label="Оглавление урока"><ol className="reader-toc">
    {entries.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
  </ol></nav>
}

export function LessonPagination({ module, lesson }: { module: LearningModule; lesson: Lesson }) {
  const index = module.lessons.findIndex(({ id }) => id === lesson.id)
  const previous = module.lessons[index - 1]
  const next = module.lessons[index + 1]

  return (
    <nav className="lesson-pagination" aria-label="Соседние уроки">
      {previous && <Link className="surface lesson-page-link" to={paths.lesson(module.id, previous.id)}>
        <ChevronLeft size={19} aria-hidden="true" /><span><small>Предыдущая тема</small><strong>{previous.title}</strong></span>
      </Link>}
      {next && <Link className="surface lesson-page-link lesson-page-next" to={paths.lesson(module.id, next.id)}>
        <span><small>Следующая тема{next.status === 'planned' && ' · Материал готовится'}</small><strong>{next.title}</strong></span><ChevronRight size={19} aria-hidden="true" />
      </Link>}
    </nav>
  )
}

function TheoryPreview({ title, html, css }: Extract<TheoryBlock, { kind: 'preview' }>) {
  const [open, setOpen] = useState(false)
  return <details className="reader-disclosure" onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary>{title}</summary>
    {open && <PlaygroundPreview source={{ html, css }} />}
  </details>
}

function TheoryContent({ block }: { block: TheoryBlock }) {
  if (block.kind === 'paragraph') return <p><InlineCode text={block.text} /></p>
  if (block.kind === 'note') return <aside className="lesson-note"><CircleAlert size={19} aria-hidden="true" /><p><InlineCode text={block.text} /></p></aside>
  if (block.kind === 'diagram') return <LayoutDiagram kind={block.diagram} caption={block.caption} />
  if (block.kind === 'preview') return <TheoryPreview {...block} />
  if (block.kind === 'type-example') return <TypeExample {...block} />
  if (block.kind === 'example') return (
    <div className="lesson-example">
      <h3>{block.title}</h3>
      {block.modules && Object.entries(block.modules).map(([filename, code]) => <CodeBlock key={filename} code={code} label={filename} />)}
      <CodeBlock code={block.code} language={block.language} label={block.modules ? 'main.js' : undefined} />
      <ol className="lesson-steps">{block.steps.map((step) => <li key={step}><InlineCode text={step} /></li>)}</ol>
    </div>
  )
  if (block.kind === 'table') return (
    <table className="lesson-table">
      <caption>{block.caption}</caption>
      <thead><tr>{block.headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead>
      <tbody>{block.rows.map((row, index) => <tr key={index}>
        {row.map((cell, column) => column === 0
          ? <th scope="row" key={column}><InlineCode text={cell} /></th>
          : <td key={column}><InlineCode text={cell} /></td>)}
      </tr>)}</tbody>
    </table>
  )
  return null
}

export function LessonReader({ module, lesson }: { module: LearningModule; lesson: ReadyLesson }) {
  const ref = { moduleId: module.id, lessonId: lesson.id }
  const openLesson = useProgress(({ openLesson }) => openLesson)
  const tasks = getLessonTasks(ref)
  const { progress, due } = usePracticeTracking()
  const next = module.lessons[module.lessons.findIndex(({ id }) => id === lesson.id) + 1]

  useEffect(() => {
    openLesson({ moduleId: module.id, lessonId: lesson.id })
  }, [module.id, lesson.id, openLesson])

  return (
    <div className="page-stack lesson-page">
      <LessonBreadcrumbs module={module} lesson={lesson} />
      <div className="lesson-header">
        <PageHeader title={lesson.title} description={lesson.description} action={<BookmarkToggle lesson={ref} />} />
        <div className="lesson-meta">
          <span><Clock3 size={16} aria-hidden="true" />{lesson.durationMinutes} мин</span>
          <span><Signal size={16} aria-hidden="true" />{difficultyLabels[lesson.difficulty]}</span>
          <span><BookOpen size={16} aria-hidden="true" />Тема {lesson.order} из {module.plannedLessons}</span>
        </div>
        <nav className="lesson-quick-links" aria-label="Действия урока">
          {!!lesson.questions.length && <Button asChild variant="outline"><a href="#quiz">К самопроверке</a></Button>}
          {!!tasks.length && <Button asChild variant="outline"><a href="#practice">К практике</a></Button>}
          {next && <Button asChild variant="ghost"><Link to={paths.lesson(module.id, next.id)}>Следующая тема <ChevronRight size={16} aria-hidden="true" /></Link></Button>}
        </nav>
      </div>
      <div className="reader-layout">
        <aside className="reader-module">
          <div className="reader-module-desktop reader-sticky">
            <h2>Уроки модуля</h2><TopicsNav module={module} />
          </div>
          <details className="reader-disclosure reader-module-compact">
            <summary><BookOpen size={17} aria-hidden="true" />Уроки модуля</summary><TopicsNav module={module} />
          </details>
        </aside>
        <aside className="reader-contents">
          <div className="reader-contents-desktop reader-sticky">
            <h2>Оглавление</h2><ContentsNav lesson={lesson} />
          </div>
          <details className="reader-disclosure reader-contents-compact">
            <summary><List size={17} aria-hidden="true" />Оглавление</summary><ContentsNav lesson={lesson} />
          </details>
        </aside>
        <article className="lesson-article" aria-label="Материалы урока">
          <section className="lesson-section" id="goals">
            <h2>Цели урока</h2>
            <ul>{lesson.objectives.map((goal) => <li key={goal}><InlineCode text={goal} /></li>)}</ul>
            {lesson.prerequisites?.length ? <>
              <h3>Перед началом</h3>
              <ul>{lesson.prerequisites.map((prior) => {
                const topic = findLesson(prior.moduleId, prior.lessonId)
                return topic && <li key={lessonKey(prior)}>
                  <Link className="text-link" to={paths.lesson(prior.moduleId, prior.lessonId)}>{topic.title}</Link>
                </li>
              })}</ul>
            </> : null}
          </section>
          {lesson.sections.map((section) => (
            <section className="lesson-section" id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              {section.blocks.map((block, index) => <TheoryContent key={index} block={block} />)}
            </section>
          ))}
          <section className="lesson-section" id="mistakes">
            <h2>Частые ошибки</h2>
            <dl className="mistake-list">{lesson.mistakes.map((item) => <div key={item.title}>
              <dt>{item.title}</dt><dd><InlineCode text={item.explanation} /></dd>
            </div>)}</dl>
          </section>
          <section className="lesson-section" id="cheat-sheet">
            <h2>Шпаргалка</h2>
            <ul>{lesson.cheatSheet.map((line) => <li key={line}><InlineCode text={line} /></li>)}</ul>
            <div className="study-actions"><CompleteTheory lesson={ref} /></div>
          </section>
          <LessonQuiz lesson={ref} questions={lesson.questions} />
          <section className="lesson-section" id="practice">
            <div className="module-progress-counts">
              <h2>Практические задания</h2>
              <PracticeCount {...practiceCompletion(tasks, progress)} />
            </div>
            {tasks.length ? <LessonTaskList tasks={tasks} progress={progress} due={due} /> : <p>У этого урока нет практических заданий.</p>}
          </section>
          <section className="lesson-section" id="interview">
            <h2>Вопросы собеседования</h2>
            <div className="study-disclosures">{lesson.interview.map((item) => <details key={item.question}>
              <summary>{item.question}</summary><p><InlineCode text={item.answer} /></p>
            </details>)}</div>
          </section>
          <section className="lesson-section" id="sources">
            <h2>Документация</h2>
            <ul>{lesson.sources.map((source) => <li key={source.url}>
              <a className="text-link" href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
            </li>)}</ul>
            {lesson.related?.length ? <>
              <h3>Связанные темы</h3>
              <ul>{lesson.related.map((related) => {
                const topic = findLesson(related.moduleId, related.lessonId)
                return topic && <li key={lessonKey(related)}>
                  <Link className="text-link" to={paths.lesson(related.moduleId, related.lessonId)}>{topic.title}</Link>
                </li>
              })}</ul>
            </> : null}
          </section>
          <LessonPagination module={module} lesson={lesson} />
          <Button asChild variant="ghost"><Link to={paths.module(module.id)}>К программе модуля</Link></Button>
        </article>
      </div>
    </div>
  )
}
