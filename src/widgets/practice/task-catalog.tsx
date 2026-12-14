import { ChevronDown, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { difficultyLabels } from '@/entities/curriculum/model'
import { practiceStatuses } from '@/features/practice/status-labels'
import { PracticeCount, TaskProgressBadges } from '@/features/practice/task-progress'
import { usePracticeTracking } from '@/features/study/practice-tracking'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { InlineCode } from '@/shared/ui/inline-code'
import { ProgressMeter } from '@/shared/ui/progress-meter'
import { TaskCatalogFilters } from './task-catalog-filters'
import { filterPracticeRows, groupPracticeRows, practiceCatalogRows, readPracticeFilters, type PracticeCatalogRow } from './task-catalog-model'

const pageSize = 12

function TaskCards({ rows, practiceSearch, grouped = false }: {
  rows: readonly PracticeCatalogRow[]; practiceSearch: string; grouped?: boolean
}) {
  const Heading = grouped ? 'h3' : 'h2'
  return <ul className="task-catalog-grid" aria-label="Задачи">
    {rows.map((entry) => {
      const { task, topic, format, demo, due } = entry
      return <li className="surface task-catalog-card" key={task.id}>
        <TaskProgressBadges {...entry} />
        <Heading className="task-card-title">
          <Link to={paths.task(task.id)} state={{ practiceSearch }}>
            <InlineCode text={task.title} /><ChevronRight size={17} aria-hidden="true" />
          </Link>
        </Heading>
        <p>{topic.module.title} · {demo ? 'Демонстрационная задача' : topic.lesson.title}</p>
        <p>{difficultyLabels[task.difficulty]} · {format.label}</p>
        {due && <Link className="text-link task-card-repeat" to={paths.repeatTask(task.id)} state={{ practiceSearch }}
          aria-label={`Повторить «${task.title}»`}>Повторить</Link>}
      </li>
    })}
  </ul>
}

type PracticeGroup = ReturnType<typeof groupPracticeRows>[number]

function TopicGroup({ group, initialOpen, practiceSearch }: {
  group: PracticeGroup; initialOpen: boolean; practiceSearch: string
}) {
  const [open, setOpen] = useState(initialOpen)
  return <details className="surface practice-topic-group" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary className="practice-topic-summary">
      <ChevronDown size={18} aria-hidden="true" />
      <strong>{group.title}</strong>
      <span className="practice-topic-summary-progress">
        <PracticeCount solved={group.solved} total={group.total} />
        <ProgressMeter compact label={`Решённые задания по теме «${group.title}»`} value={group.solved} max={group.total} />
      </span>
    </summary>
    {open && <div className="practice-topic-tasks">
      {group.rows.length < group.total && <p className="study-muted">По фильтрам показано {group.rows.length} из {group.total}</p>}
      <TaskCards rows={group.rows} practiceSearch={practiceSearch} grouped />
    </div>}
  </details>
}

export function TaskCatalog() {
  const { progress, due } = usePracticeTracking()
  const [params, setParams] = useSearchParams()
  const { key: locationKey, search: practiceSearch } = useLocation()
  const pendingSearch = useRef<{ locationKey: string; params: URLSearchParams } | undefined>(undefined)
  const filters = readPracticeFilters(params)
  const all = practiceCatalogRows(progress, due)
  const rows = filterPracticeRows(all, filters)
  const groups = filters.view === 'topics' ? groupPracticeRows(all, rows) : []
  const resultCount = filters.view === 'topics' ? groups.length : rows.length
  const totalPages = Math.max(1, Math.ceil(resultCount / pageSize))
  const page = Math.min(filters.page, totalPages)
  const start = (page - 1) * pageSize
  const stop = start + pageSize
  const allowedGroups = groups.slice(start, stop)
  const byModule = new Map<PracticeGroup['module'], PracticeGroup[]>()
  for (const group of allowedGroups) {
    const topics = byModule.get(group.module) ?? []
    topics.push(group)
    byModule.set(group.module, topics)
  }
  const solved = all.filter(({ status }) => status === 'solved').length
  const inProgress = all.filter(({ status }) => status === 'started').length
  const metrics = [
    { label: 'Всего заданий', value: all.length, status: '', repeat: '', tone: 'neutral' },
    { label: practiceStatuses.solved[0], value: solved, status: 'solved', repeat: '', tone: 'green' },
    { label: practiceStatuses.started[0], value: inProgress, status: 'started', repeat: '', tone: 'blue' },
    { label: practiceStatuses.new[0], value: all.length - solved - inProgress, status: 'new', repeat: '', tone: 'neutral' },
    { label: 'К повторению', value: due.size, status: '', repeat: '1', tone: 'yellow' },
  ]
  const active = !!(filters.query || filters.moduleId || filters.topic || filters.status || filters.difficulty || filters.check || filters.repeat)

  function update(values: Readonly<Record<string, string>>) {
    const pending = pendingSearch.current
    const next = new URLSearchParams(pending?.locationKey === locationKey ? pending.params : params)
    if (next.get('status') === 'repeat') {
      next.delete('status')
      if (!next.has('repeat')) next.set('repeat', '1')
    }
    if (!Object.hasOwn(values, 'page')) next.delete('page')
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    applySearch(next)
  }

  function applySearch(next: URLSearchParams) {
    pendingSearch.current = { locationKey, params: next }
    setParams(next, { replace: true })
  }

  return <>
    <div className="practice-status-filters" role="group" aria-label="Быстрые фильтры практики">
      {metrics.map((metric) => <button key={metric.label} type="button" className="surface practice-status-filter"
        aria-pressed={filters.status === metric.status && filters.repeat === metric.repeat}
        onClick={() => update({ status: metric.status, repeat: metric.repeat })}>
        <span className={`practice-status-number tone-${metric.tone}`}>{metric.value}</span>
        <span>{metric.label}</span>
      </button>)}
    </div>
    <TaskCatalogFilters filters={filters} update={update} active={active}
      reset={() => applySearch(new URLSearchParams(filters.view === 'all' ? 'view=all' : ''))} />
    <p className="study-muted" role="status">{rows.length
      ? `Найдено задач: ${rows.length}${filters.view === 'topics' ? ` · тем: ${groups.length}` : ''} · страница ${page} из ${totalPages}`
      : 'По этим условиям задач нет. Измените условия или сбросьте фильтры.'}</p>
    {filters.view === 'all' && rows.length > 0 && <TaskCards rows={rows.slice(start, stop)} practiceSearch={practiceSearch} />}
    {filters.view === 'topics' && [...byModule].map(([module, topics]) => <section key={module.id} className="practice-catalog-module" aria-label={module.title}>
      <h2>{module.title}</h2>
      {topics.map((group) => <TopicGroup key={group.key} group={group} practiceSearch={practiceSearch}
        initialOpen={active && groups.length === 1} />)}
    </section>)}
    {totalPages > 1 && <nav className="practice-catalog-pagination" aria-label="Страницы практики">
      <Button variant="outline" disabled={page === 1} onClick={() => update({ page: page === 2 ? '' : String(page - 1) })}>Предыдущая страница</Button>
      <Button variant="outline" disabled={page === totalPages} onClick={() => update({ page: String(page + 1) })}>Следующая страница</Button>
    </nav>}
  </>
}
