import { Link } from 'react-router'
import { modules } from '@/entities/curriculum/catalog'
import { practiceTasks } from '@/entities/practice/catalog'
import { usePractice } from '@/entities/practice/context'
import { demoWorkbenchTask } from '@/entities/practice/demo'
import { practiceSummary } from '@/entities/practice/selectors'
import { paths } from '@/shared/config/paths'

const allTasks = [...practiceTasks, demoWorkbenchTask]

export function PracticeProgress({ compact = false }: { compact?: boolean }) {
  const drafts = usePractice((state) => state.drafts)
  const cached = usePractice((state) => state.attempts)
  const attempts = Object.values(cached).flatMap((entry) => entry ? [entry.attempt] : [])
  const summary = practiceSummary(allTasks, drafts, attempts)
  const metrics = [
    ['Доступно задач', summary.total], ['Начато', summary.started], ['Пройдена автопроверка', summary.automatic],
    ['Подтверждено вручную', summary.manual], ['С ошибками в последней проверке', summary.errors], ['Попыток', summary.attempts],
  ] as const

  return <section className="surface article-panel practice-progress" aria-labelledby="practice-progress-heading">
    <h2 id="practice-progress-heading">Прогресс практики</h2>
    <dl className="practice-metrics">{metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {compact ? <Link className="text-link" to={paths.progress}>Практика по модулям</Link> : <>
      <p className="study-muted">Автоматически решёнными считаются задачи с успешной проверкой всех обязательных тестов. Ошибки считаются по последней попытке.</p>
      <div className="practice-module-progress">
        {modules.map((module) => {
          const counts = practiceSummary(allTasks.filter((task) => task.moduleId === module.id), drafts, attempts)
          return <div key={module.id}>
            <strong>{module.title}</strong>
            <span>Задач {counts.total} · начато {counts.started} · автопроверка {counts.automatic} · вручную {counts.manual} · с ошибками {counts.errors} · попыток {counts.attempts}</span>
          </div>
        })}
      </div>
    </>}
  </section>
}
