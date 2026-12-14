import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useStore } from 'zustand'
import { technologies } from '@/entities/interview/catalog'
import { interviewRecommendations } from '@/entities/interview/evaluation'
import { durations, formats, levels, maxQuestions, maxTasks, modes, type InterviewConfig, type InterviewSession } from '@/entities/interview/model'
import { defaultConfig, presets, selectInterview } from '@/entities/interview/selection'
import { newInterview } from '@/entities/interview/session'
import { useInterviewStore } from '@/features/interview/context'
import { usePersonalStudy } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'

export function InterviewSetup() {
  const [query] = useSearchParams()
  const store = useInterviewStore()
  const previous = useStore(store.state, (state) => state.entries[query.get('repeat') ?? '']?.session)
  const preset = presets.find(({ id }) => id === query.get('preset'))
  const moduleId = query.get('module')
  const validModule = technologies.find(({ id }) => id === moduleId)
  const config = previous?.config ?? preset?.config ?? (validModule ? { ...defaultConfig, title: `Тренировка · ${validModule.title}`, modules: [validModule.id] } : defaultConfig)
  return <SetupForm key={previous?.id ?? preset?.id ?? moduleId ?? 'custom'} initial={config} previous={previous} />
}

function SetupForm({ initial, previous }: { initial: InterviewConfig; previous?: InterviewSession }) {
  const [config, setConfig] = useState(initial)
  const [seed] = useState(() => crypto.randomUUID())
  const [error, setError] = useState(false)
  const navigate = useNavigate()
  const store = useInterviewStore()
  const entries = useStore(store.state, (state) => state.entries)
  const study = usePersonalStudy()
  const history = Object.values(entries).map(({ session }) => session).filter(({ status }) => status !== 'active')
    .sort((a, b) => (b.endedAt ?? 0) - (a.endedAt ?? 0)).slice(0, 3)
  const weak = new Set(study.data.topics.filter(({ repeatedErrors, pending, status }) => repeatedErrors || pending || status === 'Требует практики').map(({ key }) => key))
  for (const session of history) for (const { item, reasons } of interviewRecommendations(session)) {
    if (reasons.has('Ошибка автоматической проверки') || reasons.has('Самооценка') || reasons.has('Отмечено «Не знаю»')) weak.add(`${item.ref.moduleId}/${item.ref.lessonId}`)
  }
  const options = { seed, weak, studied: new Set(study.data.topics.filter(({ readAt }) => readAt).map(({ key }) => key)),
    recent: new Set(history.flatMap(({ items }) => items.map(({ id }) => id))) }
  const selection = selectInterview(config, options)
  const hasQuestions = config.format !== 'coding'
  const hasTasks = config.format === 'coding' || config.format === 'mixed'
  const incomplete = selection.missingQuestions + selection.missingTasks > 0
  const hasCoding = selection.items.some(({ taskId }) => !!taskId)

  function change<K extends keyof InterviewConfig>(key: K, value: InterviewConfig[K]) {
    setConfig({ ...config, [key]: value })
    setError(false)
  }
  function start(sameItems?: InterviewSession) {
    const items = sameItems?.items ?? selection.items
    const actual = { ...config, questions: items.filter(({ kind }) => kind !== 'coding').length, tasks: items.filter(({ kind }) => kind === 'coding').length }
    const session = newInterview(store.owner, sameItems?.config ?? actual, items)
    if (store.add(session)) navigate(paths.interviewSession(session.id))
    else setError(true)
  }
  function changeFormat(format: InterviewConfig['format']) {
    setConfig({ ...config, format, questions: format === 'coding' ? 0 : config.questions || 4,
      tasks: format === 'coding' || format === 'mixed' ? config.tasks || 1 : 0 })
  }

  return <div className="page-stack interview-page">
    <Link className="text-link back-link" to={paths.interview}>К собеседованиям</Link>
    <PageHeader title="Настройка собеседования" description="Уровень описывает сложность заданий. Банк рассчитан на начальный уровень и Junior+." />
    <form className="surface article-panel personal-study interview-form" onSubmit={(event) => {
      event.preventDefault()
      if (selection.items.length && !incomplete) start()
    }}>
      <h2>{config.title}</h2>
      <div className="personal-filters">
        <label className="personal-control">Формат<select value={config.format} onChange={(event) => changeFormat(event.target.value as InterviewConfig['format'])}>
          {Object.entries(formats).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <label className="personal-control">Сложность<select value={config.level} onChange={(event) => change('level', event.target.value as InterviewConfig['level'])}>
          {Object.entries(levels).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <label className="personal-control">Продолжительность<select value={config.duration} onChange={(event) => change('duration', Number(event.target.value) as InterviewConfig['duration'])}>
          {durations.map((duration) => <option key={duration} value={duration}>{duration ? `${duration} мин` : 'Без ограничения'}</option>)}
        </select></label>
        <label className="personal-control">Режим<select value={config.mode} onChange={(event) => change('mode', event.target.value as InterviewConfig['mode'])}>
          {Object.entries(modes).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
      </div>
      <fieldset className="theme-fieldset"><legend>Технологии</legend>
        <div className="interview-technologies">{technologies.map(({ id, title }) => <label className="personal-check" key={id}>
          <input type="checkbox" checked={config.modules.includes(id)} onChange={(event) => change('modules', event.target.checked
            ? [...config.modules, id] : config.modules.filter((module) => module !== id))} />{title}
        </label>)}</div>
      </fieldset>
      <details>
        <summary>Дополнительные параметры</summary>
        <div className="personal-filters">
          {hasQuestions && <label className="personal-control">Количество вопросов<input type="number" min={config.format === 'mixed' ? 0 : 1} max={maxQuestions} value={config.questions} onChange={(event) => change('questions', Math.max(0, Math.min(maxQuestions, Number(event.target.value))))} /></label>}
          {hasTasks && <label className="personal-control">Количество задач<input type="number" min={config.format === 'coding' ? 1 : 0} max={maxTasks} value={config.tasks} onChange={(event) => change('tasks', Math.max(0, Math.min(maxTasks, Number(event.target.value))))} /></label>}
        </div>
        {([['weak', 'Учитывать слабые темы'], ['studied', 'Только прочитанные темы'], ['shuffle', 'Случайный подбор'], ['recent', 'Исключить задания трёх последних завершённых интервью']] as const).map(([id, label]) =>
          <label className="personal-check" key={id}><input type="checkbox" checked={config[id]} onChange={(event) => change(id, event.target.checked)} />{label}</label>)}
      </details>
      <p className="inline-note">{config.mode === 'strict'
        ? 'Разбор открывается после завершения. Время идёт, пока страница закрыта. Пауза и возврат к предыдущему вопросу недоступны.'
        : 'Разбор доступен после ответа. Можно вернуться к предыдущему вопросу и поставить таймер на паузу.'}
        {config.duration ? ' По истечении времени интервью завершится.' : ' Таймер показывает прошедшее время.'}
      </p>
      {(hasCoding || previous?.items.some(({ taskId }) => taskId)) && <p className="inline-note">Для live coding используйте компьютер. На телефоне доступны условие и сохранённый код. Продолжение на другом устройстве доступно после подтверждённой облачной синхронизации.</p>}
      <p className="study-muted" role="status">{selection.items.length ? `Подобрано заданий: ${selection.items.length}, ориентировочно ${selection.minutes} мин.`
        : 'Подходящих заданий пока нет. Выберите другие технологии, уровень или формат.'}</p>
      {incomplete && <p className="inline-note">Не хватает вопросов: {selection.missingQuestions}, задач: {selection.missingTasks}. Уменьшите количество, увеличьте время или измените фильтры.</p>}
      {error && <p role="alert">Сессию не удалось сохранить. Проверьте параметры и попробуйте ещё раз.</p>}
      <div className="study-actions">
        <Button type="submit" disabled={!selection.items.length || incomplete}>Начать интервью</Button>
        {incomplete && selection.items.length > 0 && <Button variant="outline" onClick={() => start()}>Начать с доступными заданиями</Button>}
        {previous && <Button variant="outline" onClick={() => start(previous)}>Повторить тот же набор</Button>}
      </div>
    </form>
  </div>
}
