import { modules, publishedTopics } from '@/entities/curriculum/catalog'
import { difficultyLabels } from '@/entities/curriculum/model'
import { practiceStatuses } from '@/features/practice/status-labels'
import { Button } from '@/shared/ui/button'
import { checkingLabels, sortingLabels, type readPracticeFilters } from './task-catalog-model'

export function TaskCatalogFilters({ filters, update, reset, active }: {
  filters: ReturnType<typeof readPracticeFilters>
  update: (values: Readonly<Record<string, string>>) => void
  reset: () => void
  active: boolean
}) {
  const topics = publishedTopics.filter(({ ref }) => !filters.moduleId || ref.moduleId === filters.moduleId)
  const extraFilters = [filters.difficulty, filters.check, filters.repeat === '0' || (filters.status && filters.repeat)].filter(Boolean).length
  return <section className="surface catalog-controls practice-catalog-controls" aria-label="Поиск и фильтры задач">
    <div className="catalog-search-row practice-search-row">
      <label className="personal-control">Поиск задач
        <input type="search" value={filters.query} onChange={(event) => update({ q: event.target.value })} placeholder="Название, тема или условие" />
      </label>
      <label className="personal-control">Модуль
        <select value={filters.moduleId} onChange={(event) => update({ module: event.target.value, topic: '' })}>
          <option value="">Все модули</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
        </select>
      </label>
      <label className="personal-control">Тема
        <select value={filters.topic} onChange={(event) => update({ topic: event.target.value })}>
          <option value="">Все темы</option>{topics.map(({ ref, lesson }) => {
            const key = `${ref.moduleId}/${ref.lessonId}`
            return <option key={key} value={key}>{lesson.title}</option>
          })}{(!filters.moduleId || filters.moduleId === 'javascript-basics') && <option value="demo">Демонстрационная задача</option>}
        </select>
      </label>
    </div>
    <details className="catalog-filters">
      <summary>Фильтры{extraFilters > 0 && ` · ${extraFilters}`}</summary>
      <div className="personal-filters">
        <label className="personal-control">Статус задачи
          <select value={filters.status} onChange={(event) => update({ status: event.target.value })}>
            <option value="">Все статусы</option>{Object.entries(practiceStatuses).map(([id, [label]]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="personal-control">Сложность
          <select value={filters.difficulty} onChange={(event) => update({ difficulty: event.target.value })}>
            <option value="">Любая</option>{Object.entries(difficultyLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="personal-control">Тип проверки
          <select value={filters.check} onChange={(event) => update({ check: event.target.value })}>
            <option value="">Все типы</option>{Object.entries(checkingLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <label className="personal-control">Повторение
          <select value={filters.repeat} onChange={(event) => update({ repeat: event.target.value })}>
            <option value="">Любое</option><option value="1">К повторению</option><option value="0">Без повторения</option>
          </select>
        </label>
      </div>
    </details>
    <div className="practice-catalog-tools">
      <div className="practice-view-switch" role="group" aria-label="Вид каталога">
        <Button variant="ghost" aria-pressed={filters.view === 'topics'} onClick={() => update({ view: '' })}>По темам</Button>
        <Button variant="ghost" aria-pressed={filters.view === 'all'} onClick={() => update({ view: 'all' })}>Все задания</Button>
      </div>
      <label className="personal-control practice-sort">Сортировка
        <select value={filters.sort} onChange={(event) => update({ sort: event.target.value === 'curriculum' ? '' : event.target.value })}>
          {Object.entries(sortingLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {active && <Button variant="ghost" onClick={reset}>Сбросить фильтры</Button>}
    </div>
  </section>
}
