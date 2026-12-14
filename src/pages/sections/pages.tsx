import { Bookmark, BookOpen, ChevronRight, ClipboardList, Moon, Sun } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { modules, publishedTopics } from '@/entities/curriculum/catalog'
import { lessonKey, useProgress } from '@/entities/learning-progress/model'
import { getBookmarks, lessonProgress } from '@/entities/learning-progress/selectors'
import { usePersonalStudy } from '@/features/study/personal-data'
import { BookmarkToggle } from '@/features/study/lesson-actions'
import { useTheme } from '@/features/theme/model'
import { paths } from '@/shared/config/paths'
import { searchText } from '@/shared/lib/search-text'
import { usePageTab } from '@/shared/lib/use-page-tab'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { AccountPanel } from '@/widgets/account/account-panel'
import { OverallProgress } from '@/widgets/dashboard/learning-overview'
import { ModuleProgress } from '@/widgets/dashboard/module-progress'
import { PracticeProgress } from '@/widgets/dashboard/practice-progress'
import { StudySettings } from '@/widgets/study/study-settings'

const KnowledgeMap = lazy(() => import('@/widgets/study/study-analytics').then(({ KnowledgeMap }) => ({ default: KnowledgeMap })))
const StudyAnalytics = lazy(() => import('@/widgets/study/study-analytics').then(({ StudyAnalytics }) => ({ default: StudyAnalytics })))
const StudyActivity = lazy(() => import('@/widgets/study/study-analytics').then(({ StudyActivity }) => ({ default: StudyActivity })))

export function QuizPage() {
  const record = useProgress((state) => state.record)
  const [params, setParams] = useSearchParams()
  const [limit, setLimit] = useState(12)
  const moduleId = params.get('module') ?? ''
  const query = params.get('q') ?? ''
  const results = publishedTopics.filter(({ ref, lesson }) => (!moduleId || ref.moduleId === moduleId)
    && searchText(lesson.title).includes(searchText(query)))
  function filter(key: string, value: string) {
    const updated = new URLSearchParams(params)
    if (value) updated.set(key, value)
    else updated.delete(key)
    setParams(updated, { replace: true })
    setLimit(12)
  }
  return (
    <div className="page-stack quiz-catalog-page">
      <PageHeader title="Тестирование" description="Проверка знаний по темам программы." />
      <section className="surface queue-card" aria-label="Доступные тесты">
        <div className="queue-heading"><h2 className="section-kicker"><ClipboardList size={18} aria-hidden="true" />Доступные тесты</h2></div>
        <div className="catalog-search-row">
          <label className="personal-control">Поиск тестов<input type="search" value={query} onChange={(event) => filter('q', event.target.value)} placeholder="Название темы" /></label>
          <label className="personal-control">Модуль<select value={moduleId} onChange={(event) => filter('module', event.target.value)}>
            <option value="">Все модули</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
          </select></label>
        </div>
        <p className="study-muted" role="status">{results.length ? `Найдено тестов: ${results.length}` : 'По этим условиям тестов нет.'}</p>
        <ul className="queue-list">{results.slice(0, limit).map(({ ref, lesson, module }) => {
          const { latest, attempts } = lessonProgress(record, ref)
          return <li key={lessonKey(ref)}><Link className="queue-row" to={`${paths.lesson(ref.moduleId, ref.lessonId)}#quiz`}>
            <span className="queue-item-text"><strong>{lesson.title}</strong><span>
              {module.title} · {latest ? `Последняя попытка: ${latest.score} из ${latest.total} · Всего попыток: ${attempts.length}` : `Вопросов: ${lesson.questions.length}`}
            </span></span><ChevronRight className="queue-chevron" size={16} aria-hidden="true" />
          </Link></li>
        })}</ul>
        {limit < results.length && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
      </section>
    </div>
  )
}

const progressTabs = [
  { id: 'overview', title: 'Обзор' }, { id: 'modules', title: 'По модулям' },
  { id: 'knowledge', title: 'Карта знаний' }, { id: 'practice', title: 'Практика' }, { id: 'activity', title: 'Активность' },
] as const

export function ProgressPage() {
  const model = usePersonalStudy()
  const { hash } = useLocation()
  const { selected, select } = usePageTab(progressTabs, hash === '#knowledge-map' ? 'knowledge' : 'overview')
  return (
    <div className="page-stack progress-page">
      <PageHeader title="Прогресс" description="Теория и самопроверка учитываются отдельно. В статистику входят опубликованные уроки." />
      <PageTabs tabs={progressTabs} selected={selected} onSelect={select} label="Разделы прогресса">
        <Suspense fallback={<p role="status" className="surface panel-loading">Загружаем результаты обучения…</p>}>
          {selected === 'overview' && <div className="progress-layout"><OverallProgress showLink={false} /><StudyAnalytics model={model} /></div>}
          {selected === 'modules' && <ModuleProgress />}
          {selected === 'knowledge' && <KnowledgeMap model={model} />}
          {selected === 'practice' && <PracticeProgress />}
          {selected === 'activity' && <StudyActivity model={model} />}
        </Suspense>
      </PageTabs>
    </div>
  )
}

export function BookmarksPage() {
  const record = useProgress((state) => state.record)
  const bookmarks = getBookmarks(record)
  return (
    <div className="page-stack">
      <PageHeader title="Избранное" />
      {bookmarks.length ? <section className="surface queue-card detail-width" aria-label="Сохранённые уроки">
        <div className="queue-heading"><h2 className="section-kicker"><Bookmark size={18} aria-hidden="true" />Сохранённые уроки</h2></div>
        <ul className="queue-list">{bookmarks.map(({ lesson, ref, module }) => <li key={lessonKey(ref)} className="bookmark-row">
          <Link className="queue-row" to={paths.lesson(ref.moduleId, ref.lessonId)}>
            <span className="queue-item-icon tone-blue"><BookOpen size={16} aria-hidden="true" /></span>
            <span className="queue-item-text"><strong>{lesson.title}</strong><span>{module.title}</span></span>
          </Link>
          <BookmarkToggle lesson={ref} iconOnly />
        </li>)}</ul>
      </section> : <EmptyState icon={Bookmark} title="Пока пусто" description="Добавьте урок в избранное, чтобы вернуться к нему позже.">
        <Link className="text-link" to={paths.learn}>К программе <ChevronRight size={16} aria-hidden="true" /></Link>
      </EmptyState>}
    </div>
  )
}

const themes = [{ value: 'dark', label: 'Тёмная', icon: Moon }, { value: 'light', label: 'Светлая', icon: Sun }] as const

export function SettingsPage() {
  const theme = useTheme((state) => state.theme)
  const setTheme = useTheme((state) => state.setTheme)

  return (
    <div className="page-stack">
      <PageHeader title="Настройки" />
      <AccountPanel />
      <StudySettings />
      <section className="surface article-panel detail-width">
        <fieldset className="theme-fieldset">
          <legend>Тема оформления</legend>
          <p>Выбор сохраняется в этом браузере.</p>
          <div className="theme-options">
            {themes.map(({ value, label, icon: Icon }) => (
              <label className="theme-option" key={value}>
                <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} />
                <Icon size={19} aria-hidden="true" />{label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>
    </div>
  )
}
