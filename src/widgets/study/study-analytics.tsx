import { Link } from 'react-router'
import { modules } from '@/entities/curriculum/catalog'
import { dueReviews } from '@/entities/learning-progress/personal-study'
import { addDays, formatCalendarDay } from '@/entities/learning-progress/review-calendar'
import { formatStudyDate } from '@/entities/learning-progress/selectors'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'

const accuracy = (correct: number, wrong: number) => correct + wrong ? `${Math.round(100 * correct / (correct + wrong))}%` : 'Нет ответов'

export function StudyAnalytics({ model }: { model: PersonalStudyView }) {
  const { data, settings, today } = model
  const { totals } = data
  const metrics = [
    ['Завершено тестов', totals.quizzes], ['Правильных ответов', totals.correct],
    ['Неправильных ответов', totals.wrong], ['Точность ответов', accuracy(totals.correct, totals.wrong)],
    ['Решено разных задач', data.practice.automatic + data.practice.manual], ['Практических попыток', totals.practice],
    ['Успешных автопроверок', data.autoSucceeded], ['Ручных подтверждений', data.manualSucceeded],
    ['В очереди повторения', dueReviews(data, settings, today).length],
  ] as const
  return <section className="surface article-panel personal-study" aria-labelledby="study-analytics-heading">
    <h2 id="study-analytics-heading">Результаты обучения</h2>
    <dl className="practice-metrics">{metrics.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{amount}</dd></div>)}</dl>
  </section>
}

export function StudyActivity({ model }: { model: PersonalStudyView }) {
  const { data, today } = model
  const recent = data.days.filter(({ date }) => date >= addDays(today, -13)).slice(-14)
  const peak = Math.max(1, ...recent.map(({ correct, wrong, quizzes, practice, theory }) => correct + wrong + quizzes + practice + theory))
  return <section className="surface article-panel personal-study" aria-labelledby="study-activity-heading">
    <h2 id="study-activity-heading">Активность за последние 14 дней</h2>
    {recent.length ? <ul className="personal-list personal-activity">{recent.map(({ date, correct, wrong, quizzes, practice, theory }) => {
      const count = correct + wrong + quizzes + practice + theory
      return <li key={date}>
        <time dateTime={date}>{formatCalendarDay(date)}</time>
        <progress value={count} max={peak} aria-label={`Учебные события за ${formatCalendarDay(date)}: ${count}`} />
        <span className="study-muted">Ответов {correct + wrong} · точность {accuracy(correct, wrong)} · тестов {quizzes} · задач {practice} · теория {theory}</span>
      </li>
    })}</ul> : <p>Пока нет учебной активности за этот период.</p>}
    <p className="study-muted">Точность показывает результаты ответов за день. Состав и сложность вопросов могут различаться.</p>
  </section>
}

export function KnowledgeMap({ model }: { model: PersonalStudyView }) {
  const { data } = model
  return <section className="surface article-panel personal-study" id="knowledge-map" aria-labelledby="knowledge-map-heading">
    <h2 id="knowledge-map-heading">Карта знаний</h2>
    <p className="study-muted">Оценка отражает доступные результаты обучения. Открытие урока учитывается только для продолжения, а ручное подтверждение отображается отдельно.</p>
    {modules.map((module) => {
      const topics = data.topics.filter(({ ref }) => ref.moduleId === module.id)
      if (!topics.length) return null
      return <details key={module.id}>
        <summary>{module.title} · прочитано {topics.filter(({ readAt }) => readAt).length} из {topics.length}</summary>
        <ul className="personal-list">{topics.map((topic) => <li key={topic.key}>
          <div>
            <Link className="text-link" to={paths.lesson(topic.ref.moduleId, topic.ref.lessonId)}>{topic.lesson.title}</Link>
            <div><strong>{topic.status}</strong> · {topic.reason}</div>
            <div className="study-muted">Теория · {topic.readAt ? 'прочитана' : 'впереди'}. Самопроверка · {topic.correct} из {topic.questionsObserved} по последним ответам, тестов {topic.quizzes}.</div>
            <div className="study-muted">Практика · авто {topic.practice.automatic}, вручную {topic.practice.manual}, всего задач {topic.practice.total}. Попыток по теме · {topic.attempts}.</div>
            <div className="study-muted">{topic.last ? `Активность ${formatStudyDate(topic.last)}` : 'Активности пока нет'} · {topic.due ? `повторение ${formatCalendarDay(topic.due)}` : 'дата повторения появится после проверок'}</div>
          </div>
        </li>)}</ul>
      </details>
    })}
  </section>
}
