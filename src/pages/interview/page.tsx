import { ChevronRight, ClipboardList, History, MessagesSquare, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { useStore } from 'zustand'
import { findModule, publishedTopics } from '@/entities/curriculum/catalog'
import { questionAudit, technologies } from '@/entities/interview/catalog'
import { interviewRecommendations, summarizeInterview } from '@/entities/interview/evaluation'
import { formats, levels, statuses, type InterviewSession } from '@/entities/interview/model'
import { presets, selectInterview } from '@/entities/interview/selection'
import { interviewElapsed, timeLabel } from '@/entities/interview/session'
import { useInterviewStore } from '@/features/interview/context'
import { InterviewSaveStatus, InterviewScope } from '@/features/interview/scope'
import { paths } from '@/shared/config/paths'
import { searchText } from '@/shared/lib/search-text'
import { usePageTab } from '@/shared/lib/use-page-tab'
import { Button } from '@/shared/ui/button'
import { InlineCode } from '@/shared/ui/inline-code'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { AnswerExplanation } from '@/widgets/interview/answer-explanation'

const tabs = [
  { id: 'overview', title: 'Обзор' }, { id: 'presets', title: 'Сценарии' }, { id: 'catalog', title: 'Вопросы' }, { id: 'history', title: 'История' },
] as const
const guide = publishedTopics.filter(({ module }) => module.id === 'interview')

export function InterviewLayout() {
  return <InterviewScope><InterviewOutlet /></InterviewScope>
}

function InterviewOutlet() {
  const { pathname, state } = useLocation()
  const store = useInterviewStore()
  useEffect(() => {
    const conflict = state?.interviewConflict
    const destination = state?.interviewCopy
    const revision = state?.interviewConflictRevision
    if (typeof conflict === 'string' && typeof destination === 'string' && typeof revision === 'string'
      && (pathname === paths.interviewSession(destination) || pathname === paths.interviewResults(destination))
      && store.state.getState().entries[destination]) store.useCloudVersion(conflict, revision)
  }, [pathname, state, store])
  return <Outlet />
}

function names(ids: readonly string[]) {
  return ids.map((id) => findModule(id)?.title ?? id).join(' · ')
}

function SessionRow({ session }: { session: InterviewSession }) {
  const stats = summarizeInterview(session)
  const duration = session.endedAt !== undefined ? timeLabel(interviewElapsed(session, session.endedAt))
    : session.config.duration ? `${session.config.duration} мин` : 'Без ограничения'
  return <li><Link className="queue-row" to={session.status === 'active' ? paths.interviewSession(session.id) : paths.interviewResults(session.id)}>
    <span className="queue-item-text"><strong>{session.config.title}</strong>
      <span>{new Date(session.startedAt).toLocaleDateString('ru-RU')} · {formats[session.config.format]} · {duration} · {statuses[session.status]}</span>
      <span>{names(session.config.modules)}</span>
      <span>Автопроверки {stats.pass} успешно / {stats.fail} с ошибкой · самооценок {stats.self.reduce((sum, count) => sum + count, 0)}</span>
    </span><ChevronRight size={17} aria-hidden="true" /></Link></li>
}

function InterviewHistory({ sessions }: { sessions: InterviewSession[] }) {
  const [moduleId, setModule] = useState('')
  const [format, setFormat] = useState('')
  const [status, setStatus] = useState('')
  const [date, setDate] = useState('')
  const [limit, setLimit] = useState(12)
  const filtered = sessions.filter((session) => (!moduleId || session.config.modules.includes(moduleId)) && (!format || session.config.format === format)
    && (!status || session.status === status) && (!date || new Date(session.startedAt).toLocaleDateString('sv-SE') === date))
  return <section className="surface article-panel personal-study">
    <h2 className="personal-heading"><History size={19} aria-hidden="true" />История собеседований</h2>
    <div className="personal-filters" onChange={() => setLimit(12)}>
      <label className="personal-control">Технология<select value={moduleId} onChange={(event) => setModule(event.target.value)}><option value="">Все</option>
        {technologies.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}</select></label>
      <label className="personal-control">Формат<select value={format} onChange={(event) => setFormat(event.target.value)}><option value="">Все</option>
        {Object.entries(formats).map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
      <label className="personal-control">Статус<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Все</option>
        {Object.entries(statuses).map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
      <label className="personal-control">Дата<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
    </div>
    {!filtered.length && <p>{sessions.length ? 'По выбранным условиям сессий нет.' : 'Здесь появятся начатые и завершённые собеседования.'}</p>}
    <ul className="queue-list personal-list">{filtered.slice(0, limit).map((session) => <SessionRow key={session.id} session={session} />)}</ul>
    {limit < filtered.length && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
  </section>
}

function QuestionCatalog() {
  const [query, setQuery] = useState('')
  const [moduleId, setModule] = useState('')
  const [limit, setLimit] = useState(12)
  const needle = searchText(query)
  const items = questionAudit.filter((item) => (!moduleId || item.moduleId === moduleId) && searchText(`${item.prompt} ${item.topic}`).includes(needle))
  return <div className="page-stack">
    <section className="surface article-panel personal-study">
      <h2>Каталог вопросов</h2>
      <div className="catalog-search-row" onChange={() => setLimit(12)}>
        <label className="personal-control">Поиск вопросов<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="personal-control">Модуль<select value={moduleId} onChange={(event) => setModule(event.target.value)}>
          <option value="">Все модули</option>{[...technologies, { id: 'interview', title: 'Подготовка к собеседованиям' }].map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select></label>
      </div>
      <p className="study-muted" role="status">Найдено вопросов: {items.length}</p>
      {items.slice(0, limit).map((item) => <details key={item.id}><summary><InlineCode text={item.prompt} /></summary>
        <div className="interview-answer-review">
          <p className="study-muted">{item.topic} · {levels[item.level]} · {item.minutes} мин · самооценка</p>
          <AnswerExplanation item={item} />
          <Link className="text-link" to={paths.lesson(item.ref.moduleId, item.ref.lessonId)}>Связанная теория</Link>
        </div>
      </details>)}
      {items.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
    </section>
    <section className="surface queue-card" aria-label="Программа подготовки">
      <div className="queue-heading"><h2 className="section-kicker"><MessagesSquare size={18} aria-hidden="true" />Программа подготовки</h2></div>
      <ul className="queue-list">{guide.map(({ ref, lesson }) => <li key={lesson.id}><Link className="queue-row" to={paths.lesson(ref.moduleId, ref.lessonId)}>
        <span className="queue-item-text"><strong>{lesson.title}</strong><span>{lesson.description}</span></span><ChevronRight size={16} aria-hidden="true" />
      </Link></li>)}</ul>
    </section>
  </div>
}

export function InterviewPage() {
  const store = useInterviewStore()
  const entries = useStore(store.state, (state) => state.entries)
  const sessions = Object.values(entries).map(({ session }) => session).sort((a, b) => b.startedAt - a.startedAt)
  const active = sessions.find(({ status }) => status === 'active')
  const latest = sessions.find(({ status }) => status !== 'active')
  const tab = usePageTab(tabs, 'overview')
  const recommended = latest ? interviewRecommendations(latest).slice(0, 3) : []

  return <div className="page-stack interview-page">
    <PageHeader title="Подготовка к собеседованиям" description="Ответьте на вопросы, разберите код или решите задачи в условиях тренировочного интервью." />
    <PageTabs tabs={tabs} selected={tab.selected} onSelect={tab.select} label="Разделы собеседований">
      {tab.selected === 'overview' && <div className="page-stack">
        <section className="surface interview-hero">
          <div><h2>{active ? 'Продолжите собеседование' : 'Начните тренировку'}</h2>
            <p>{active ? `${active.config.title} · вопрос ${active.index + 1} из ${active.items.length}` : 'Выберите технологии, формат и время.'}</p>
          </div>
          <div className="study-actions">
            <Button asChild><Link to={active ? paths.interviewSession(active.id) : paths.interviewSetup}><Play size={16} aria-hidden="true" />{active ? 'Продолжить собеседование' : 'Настроить собеседование'}</Link></Button>
            {active && <Button asChild variant="outline"><Link to={paths.interviewSetup}>Новое интервью</Link></Button>}
            {!active && <Button asChild variant="outline"><Link to={`${paths.interviewSetup}?preset=js-quick`}>Быстрая проверка JavaScript</Link></Button>}
          </div>
        </section>
        <section className="surface queue-card">
          <div className="queue-heading"><h2 className="section-kicker"><ClipboardList size={18} aria-hidden="true" />Последний результат</h2></div>
          {latest ? <ul className="queue-list"><SessionRow session={latest} /></ul> : <p className="queue-message">Результаты появятся после первой завершённой тренировки.</p>}
        </section>
        {recommended.length > 0 && <section className="surface article-panel personal-study"><h2>Темы для подготовки</h2>
          <ul className="personal-list">{recommended.map(({ item, reasons }) => <li key={item.id}><Link className="text-link" to={paths.lesson(item.ref.moduleId, item.ref.lessonId)}>{item.topic}</Link>
            <span className="study-muted">{[...reasons].join(' · ')}</span></li>)}</ul>
        </section>}
      </div>}
      {tab.selected === 'presets' && <ul className="interview-presets">{presets.map(({ id, config, description }) => {
        const selection = selectInterview(config, { seed: id })
        const questions = selection.items.filter(({ kind }) => kind !== 'coding').length
        const modes = new Set(selection.items.map(({ checking }) => checking))
        return <li className="surface article-panel" key={id}>
          <h2>{config.title}</h2><p>{description}</p><p className="study-muted">{names(config.modules)}</p>
          <p className="study-muted">{config.duration} мин · вопросов {questions} · задач {selection.items.length - questions}
            {' · '}{modes.has('automatic') || modes.has('combined') ? 'Есть автопроверка' : 'Самооценка'}</p>
          <Link className="text-link" to={`${paths.interviewSetup}?preset=${id}`}>Выбрать сценарий <ChevronRight size={15} aria-hidden="true" /></Link>
        </li>
      })}</ul>}
      {tab.selected === 'catalog' && <QuestionCatalog />}
      {tab.selected === 'history' && <InterviewHistory sessions={sessions} />}
    </PageTabs>
    <InterviewSaveStatus />
  </div>
}
