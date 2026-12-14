import { useState } from 'react'
import { Link } from 'react-router'
import { findModule } from '@/entities/curriculum/catalog'
import type { ReviewItem } from '@/entities/learning-progress/personal-study'
import { formatCalendarDay } from '@/entities/learning-progress/review-calendar'
import { formatStudyDate } from '@/entities/learning-progress/selectors'
import { getPlaygroundTask } from '@/entities/practice/playground-catalog'
import { passedAll, newestFirst } from '@/entities/practice/selectors'
import { getTypeScriptTask } from '@/entities/practice/typescript-catalog'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { InlineCode } from '@/shared/ui/inline-code'

export function ReviewPractice({ queued }: { queued: readonly ReviewItem[] }) {
  const [limit, setLimit] = useState(12)
  const tasks = queued.flatMap(({ activity, schedule }) => activity.kind === 'practice' ? [{ activity, schedule }] : [])
  return <section className="surface article-panel personal-study" aria-labelledby="review-practice-heading">
    <h2 id="review-practice-heading">Практика к повторению</h2>
    {!tasks.length && <p>Сейчас нет задач к повторению. <Link className="text-link" to={paths.practice}>Открыть каталог практики</Link></p>}
    {tasks.length > 0 && <ul className="personal-list">{tasks.slice(0, limit).map(({ activity, schedule }) => <li key={activity.id}>
      <div>
        <Link className="text-link" to={paths.repeatTask(activity.task.id)}><InlineCode text={activity.title} /></Link>
        <div className="study-muted">{findModule(activity.ref.moduleId)?.title} · {activity.theme}</div>
        <div className="study-muted">{schedule.last.correct ? `Дата повторения · ${formatCalendarDay(schedule.due)}` : 'Последняя проверка с ошибкой'}</div>
      </div>
      <Link className="text-link" to={paths.lesson(activity.ref.moduleId, activity.ref.lessonId)}>К теории</Link>
    </li>)}</ul>}
    {tasks.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
  </section>
}

export function ReviewHistory({ model }: { model: PersonalStudyView }) {
  const [limit, setLimit] = useState(12)
  const [practiceLimit, setPracticeLimit] = useState(12)
  const practice = model.data.topics.flatMap(({ tasks }) => tasks.flatMap(({ task }) =>
    (model.data.practiceById.get(task.id) ?? []).flatMap((attempt) => attempt.repeatOn ? [{ task, attempt }] : [])))
    .sort((a, b) => newestFirst(a.attempt, b.attempt))
  return <section className="surface article-panel personal-study" aria-labelledby="review-history-heading">
    <h2 id="review-history-heading">История сессий</h2>
    {!model.sessions.length && <p>История появится после начала первого повторения.</p>}
    {model.sessions.length > 0 && <ul className="personal-list">{model.sessions.slice(0, limit).map(({ at, entry }) => {
      const outcomes = entry.questions.flatMap((id) => {
        const answer = model.record.study?.[`answer:${entry.id}:${id}`]?.entry
        return answer?.kind === 'answer' ? [answer.outcome] : []
      })
      const correct = outcomes.filter((outcome) => outcome === 'correct').length
      const wrong = outcomes.filter((outcome) => outcome === 'wrong').length
      return <li key={entry.id}>
        <div><strong>{entry.finished ? 'Завершена' : 'В процессе'}</strong> · <time dateTime={at}>{formatStudyDate(at)}</time>
          <div className="study-muted">Вопросов {entry.questions.length} · верных {correct} · ошибок {wrong} · пропущено {outcomes.length - correct - wrong}</div>
        </div>
        <Link className="text-link" to={paths.reviewSession(entry.id)}>{entry.finished ? 'Открыть итог' : 'Открыть сессию'}</Link>
      </li>
    })}</ul>}
    {model.sessions.length > limit && <Button variant="outline" onClick={() => setLimit(limit + 12)}>Показать ещё</Button>}
    {practice.length > 0 && <details>
      <summary>История повторной практики · {practice.length}</summary>
      <ul className="personal-list">{practice.slice(0, practiceLimit).map(({ task, attempt }) => {
        const manual = getPlaygroundTask(task.id)?.manual || getTypeScriptTask(task.id)?.manual
        const result = attempt.mode === 'manual' ? 'Подтверждено вручную'
          : passedAll(attempt) ? manual ? 'Автотесты пройдены, есть ручные критерии' : 'Автотесты пройдены' : 'Автопроверка не пройдена'
        return <li key={attempt.id}>
          <div><strong><InlineCode text={task.title} /></strong><div className="study-muted">{result} · {formatStudyDate(attempt.at)}</div></div>
          <Link className="text-link" to={`${paths.task(task.id)}#practice-output-heading`}>Результаты задачи</Link>
        </li>
      })}</ul>
      {practice.length > practiceLimit && <Button variant="outline" onClick={() => setPracticeLimit(practiceLimit + 12)}>Показать ещё попытки</Button>}
    </details>}
  </section>
}
