import { CalendarDays } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { activityCatalog, buildDailyPlan, dailyPlanStatus } from '@/entities/learning-progress/personal-study'
import { availableMinutes, type PlanItem, type StudyMinutes } from '@/entities/learning-progress/study-state'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'

function activityPath(item: PlanItem) {
  const activity = activityCatalog.get(item.id)
  if (!activity) return
  const lesson = paths.lesson(activity.ref.moduleId, activity.ref.lessonId)
  if (activity.kind === 'question') return paths.reviewQuestion(activity.id)
  if (activity.kind === 'practice') return item.repeat ? paths.repeatTask(activity.task.id) : paths.task(activity.task.id)
  return activity.kind === 'quiz' ? `${lesson}#quiz` : lesson
}

const kinds = { question: 'Повторить вопрос', practice: 'Практика', theory: 'Изучить теорию', quiz: 'Пройти самопроверку' } as const
const statuses = { done: 'Выполнено', skip: 'Пропущено', postpone: 'Перенесено на завтра', pending: 'Ожидает' } as const
const groups = [
  { id: 'theory', label: 'Теория' }, { id: 'quiz', label: 'Самопроверка' },
  { id: 'practice', label: 'Практика' }, { id: 'repeat', label: 'Повторение' },
] as const

export function TodayPlan({ model }: { model: PersonalStudyView }) {
  const { data, record, drafts, save, settings, today } = model
  const saved = record.study?.[`plan:${today}`]?.entry
  const suggestion = useMemo(() => buildDailyPlan(data, record, drafts, settings, today), [data, record, drafts, settings, today])
  const plan = saved?.kind === 'plan' ? saved : suggestion
  const items = plan.items.flatMap((item) => {
    const activity = activityCatalog.get(item.id)
    const href = activityPath(item)
    return activity && href ? [{ item, activity, href, status: dailyPlanStatus(plan, item, data, record) }] : []
  })
  const done = items.filter(({ status }) => status === 'done').length
  const pending = items.filter(({ status }) => status === 'pending')
  const next = pending[0]
  const approximate = items.reduce((total, { item }) => total + item.minutes, 0)
  function row({ item, activity, href, status }: (typeof items)[number]) {
    return <li key={item.id}>
      <div>{item === next?.item && <span className="plan-next">Рекомендуемое действие</span>}
        <Link className="text-link" to={href}>{activity.title}</Link>
        <div className="study-muted">{kinds[activity.kind]} · {item.minutes} мин · {statuses[status]}</div>
        <div className="study-muted">{item.reason}</div>
      </div>
      {plan.startedAt && !plan.finished && status === 'pending' && <div className="study-actions">
        <Button variant="ghost" onClick={() => save({ kind: 'plan-action', date: today, activity: item.id, status: 'skip' })}>Пропустить <span className="sr-only">{activity.title}</span></Button>
        <Button variant="ghost" onClick={() => save({ kind: 'plan-action', date: today, activity: item.id, status: 'postpone' })}>На завтра <span className="sr-only">{activity.title}</span></Button>
      </div>}
    </li>
  }
  const additional = items.filter(({ item }) => item !== next?.item)
  return <section className="surface article-panel personal-study" id="today-plan" aria-labelledby="today-heading">
    <h2 id="today-heading" className="personal-heading"><CalendarDays size={20} aria-hidden="true" /> План на сегодня</h2>
    <label className="personal-control">Время на обучение
      <select value={settings.minutes} onChange={(event) => save({ kind: 'preferences', settings: { ...settings, minutes: Number(event.target.value) as StudyMinutes } })}>
        {availableMinutes.map((minutes) => <option key={minutes} value={minutes}>{minutes} мин</option>)}
      </select>
    </label>
    <p className="study-muted">{plan.startedAt ? `Выполнено ${done} из ${items.length}${plan.finished ? ' · план завершён' : ''}. ` : ''}
      {items.length > 0 && `Ориентировочно ${approximate} мин из ${plan.minutes}.`}</p>
    {items.length === 0 && <p>На сегодня подходящих рекомендаций нет. <Link className="text-link" to={paths.learn}>Открыть программу</Link></p>}
    {items.length > 0 && !plan.finished && <div className="study-actions">
      {!plan.startedAt && <Button variant="outline" onClick={() => save({ ...plan, startedAt: new Date().toISOString() })}>Начать план</Button>}
      {plan.startedAt && next && <Button asChild variant="outline"><Link to={next.href}>Продолжить план</Link></Button>}
      {plan.startedAt && !pending.length && <Button variant="outline" onClick={() => save({ ...plan, finished: true })}>Завершить план</Button>}
    </div>}
    {next && <ol className="personal-list plan-recommended">{row(next)}</ol>}
    {additional.length > 0 && <details className="plan-activities"><summary>{next ? 'Остальные активности' : 'Активности плана'} · {additional.length}</summary>
      {groups.map(({ id, label }) => {
        const bucket = additional.filter(({ item, activity }) => (item.repeat || activity.kind === 'question' ? 'repeat' : activity.kind) === id)
        return bucket.length > 0 && <div key={id}><h3>{label}</h3><ol className="personal-list">{bucket.map(row)}</ol></div>
      })}
    </details>}
  </section>
}
