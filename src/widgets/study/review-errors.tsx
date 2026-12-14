import { useState } from 'react'
import { Link } from 'react-router'
import { findModule, modules } from '@/entities/curriculum/catalog'
import { formatStudyDate, lessonProgress } from '@/entities/learning-progress/selectors'
import { addDays, formatCalendarDay } from '@/entities/learning-progress/review-calendar'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { searchText } from '@/shared/lib/search-text'
import { Button } from '@/shared/ui/button'
import { InlineCode } from '@/shared/ui/inline-code'

export function ReviewErrors({ model }: { model: PersonalStudyView }) {
  const { data, today, record } = model
  const [moduleId, setModule] = useState('')
  const [query, setQuery] = useState('')
  const [lesson, setLesson] = useState('')
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('active')
  const [days, setDays] = useState(0)
  const [minimum, setMinimum] = useState(1)
  const [limit, setLimit] = useState(12)
  const since = days ? addDays(today, 1 - days) : undefined
  const allErrors = data.review.filter(({ schedule }) => schedule.errors > 0)
  const needle = searchText(query)
  const errors = allErrors.filter(({ activity, schedule }) =>
    (!moduleId || activity.ref.moduleId === moduleId) && (!lesson || `${activity.ref.moduleId}/${activity.ref.lessonId}` === lesson)
      && (!kind || activity.kind === kind) && (!status || (schedule.last.correct ? 'fixed' : 'active') === status)
      && (!since || schedule.lastDay >= since) && schedule.errors >= minimum
      && (!needle || searchText(`${activity.title} ${activity.theme} ${findModule(activity.ref.moduleId)?.title ?? ''}`).includes(needle)))
    .sort((a, b) => Number(a.schedule.last.correct) - Number(b.schedule.last.correct) || b.schedule.errors - a.schedule.errors
      || Date.parse(b.schedule.last.at) - Date.parse(a.schedule.last.at) || a.activity.id.localeCompare(b.activity.id))
  const weak = data.topics.filter(({ repeatedErrors }) => repeatedErrors > 0)
  const filterCount = [moduleId, lesson, kind, days, minimum > 1].filter(Boolean).length
  const known = new Set(allErrors.map(({ activity }) => activity.id))
  const legacy = data.topics.flatMap(({ ref, lesson: topic }) => {
    const latest = lessonProgress(record, ref).latest
    const count = topic.questions.filter((question) => latest?.incorrectQuestionIds?.includes(question.id)
      && !known.has(`q:${ref.moduleId}/${ref.lessonId}/${question.id}`)).length
    return count ? [{ lesson: topic, ref, count }] : []
  })

  return <section className="surface article-panel personal-study" aria-labelledby="study-errors-heading">
    <h2 id="study-errors-heading">Работа над ошибками</h2>
    {!allErrors.length && !legacy.length ? <p>Пока нет сохранённых ошибок самопроверки или практики.</p> : <>
      {!!allErrors.length && <div className="catalog-controls" onChange={() => setLimit(12)}>
        <div className="catalog-search-row">
          <label className="personal-control">Поиск ошибок<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Вопрос, задача или тема" /></label>
          <label className="personal-control">Статус ошибки <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Актуальные</option><option value="fixed">Исправленные</option><option value="">Все</option>
          </select></label>
        </div>
        <details className="catalog-filters">
          <summary>Фильтры{filterCount > 0 && ` · ${filterCount}`}</summary>
          <div className="personal-filters">
        <label className="personal-control">Модуль <select value={moduleId} onChange={(e) => { setModule(e.target.value); setLesson('') }}>
          <option value="">Все модули</option>{modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
        </select></label>
        <label className="personal-control">Тема <select value={lesson} onChange={(e) => setLesson(e.target.value)}>
          <option value="">Все темы</option>{data.topics.filter((topic) => !moduleId || topic.ref.moduleId === moduleId)
            .map((topic) => <option key={topic.key} value={topic.key}>{topic.lesson.title}</option>)}
        </select></label>
        <label className="personal-control">Активность <select value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">Все</option><option value="question">Вопросы</option><option value="practice">Задачи</option>
        </select></label>
        <label className="personal-control">Последняя попытка <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={0}>За всё время</option><option value={7}>Последние 7 дней</option><option value={30}>Последние 30 дней</option>
        </select></label>
        <label className="personal-control">Число ошибок <select value={minimum} onChange={(e) => setMinimum(Number(e.target.value))}>
          <option value={1}>Одна и больше</option><option value={2}>Две и больше</option><option value={3}>Три и больше</option>
        </select></label>
          </div>
        </details>
      </div>}
      {!!allErrors.length && <p className="study-muted" role="status">Найдено записей: {errors.length}</p>}
      {!!allErrors.length && !errors.length && <p>По выбранным фильтрам ошибок нет.</p>}
      {!!errors.length && <ul className="personal-list review-error-list">{errors.slice(0, limit).map(({ activity, schedule }) => {
        const theory = paths.lesson(activity.ref.moduleId, activity.ref.lessonId)
        const diagnostic = schedule.history.filter((event) => !event.correct && event.diagnostic).at(-1)?.diagnostic
        return <li key={activity.id}>
          <div>
            <strong><InlineCode text={activity.title} /></strong>
            <div className="study-muted">{findModule(activity.ref.moduleId)?.title} · {activity.theme}</div>
            <div className="error-meta"><span className={`status-pill tone-${schedule.last.correct ? 'green' : 'yellow'}`}>{schedule.last.correct ? 'Исправлено' : 'Актуальная ошибка'}</span>
              <span className="study-muted">Неудачных попыток {schedule.errors} · последняя {formatStudyDate(schedule.last.at)}</span>
            </div>
            <details><summary>История ответов и проверок</summary>
              <p className="study-muted">Повторение {formatCalendarDay(schedule.due)} · всего попыток {activity.kind === 'practice'
                ? data.practiceById.get(activity.task.id)?.length ?? schedule.history.length : schedule.history.length}</p>
              {activity.kind === 'practice' && diagnostic && <p className="study-muted">Последняя диагностика · {diagnostic}</p>}
              <div className="study-actions"><Link className="text-link" to={theory}>К теории</Link>
                {activity.kind === 'practice' && <Link className="text-link" to={`${paths.task(activity.task.id)}#practice-output-heading`}>Результаты задачи</Link>}
              </div><ul>
              {schedule.history.slice().reverse().map(({ at, correct, attemptId, choices }, index) => <li key={attemptId ?? `${at}:${index}`}>
                {formatStudyDate(at)} · {correct ? 'Успех' : 'Ошибка'}
                {activity.kind === 'question' && !correct && choices && ` · выбран ответ: ${choices.map((choice) => activity.question.options[choice]).join(', ')}`}
              </li>)}
              </ul></details>
          </div>
          <Button asChild variant="outline"><Link to={activity.kind === 'practice' ? paths.repeatTask(activity.task.id) : paths.reviewQuestion(activity.id)}>
            {activity.kind === 'practice' ? 'Решить заново' : 'Ответить снова'}
          </Link></Button>
        </li>
      })}</ul>}
      {errors.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
      {weak.length > 0 && <p><Link className="text-link" to={`${paths.progress}#knowledge-map`}>Темы с повторяющимися ошибками ({weak.length})</Link></p>}
      {!!legacy.length && <details><summary>Старые самопроверки с неполными данными</summary><ul>
        {legacy.map(({ lesson: topic, ref, count }) => <li key={`${ref.moduleId}/${ref.lessonId}`}>
          <Link className="text-link" to={`${paths.lesson(ref.moduleId, ref.lessonId)}#quiz`}>{topic.title}</Link> · ошибок без сохранённого ответа {count}
        </li>)}
      </ul></details>}
    </>}
  </section>
}
