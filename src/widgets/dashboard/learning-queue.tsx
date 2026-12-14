import { ChevronRight, Code2, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { dueReviews } from '@/entities/learning-progress/personal-study'
import { formatStudyDate } from '@/entities/learning-progress/selectors'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { InlineCode } from '@/shared/ui/inline-code'

export function ReviewQueue({ model }: { model: PersonalStudyView }) {
  const { data, today, settings, activeSession } = model
  const queue = dueReviews(data, settings, today)
  const weak = data.topics.filter(({ repeatedErrors }) => repeatedErrors > 0)
  return <section className="surface queue-card" aria-labelledby="review-heading">
    <div className="queue-heading">
      <h2 className="section-kicker" id="review-heading"><RotateCcw size={18} aria-hidden="true" />К повторению</h2>
      <Link className="text-link" to={activeSession ? paths.reviewSession(activeSession.id) : paths.review}>
        {activeSession ? 'Продолжить сессию' : 'Открыть'} <ChevronRight size={15} aria-hidden="true" />
      </Link>
    </div>
    <p className="queue-message">{queue.length ? `В очереди ${queue.length}.` : 'Рекомендации появятся после самопроверки и практики.'}</p>
    {!!queue.length && <ul className="queue-list">{queue.slice(0, 3).map(({ activity }) => <li key={activity.id}>
      <Link className="queue-row" to={activity.kind === 'practice' ? paths.repeatTask(activity.task.id) : paths.reviewQuestion(activity.id)}>
        <span className="queue-item-text"><strong><InlineCode text={activity.title} /></strong><span>{activity.theme}</span></span>
        <ChevronRight className="queue-chevron" size={16} aria-hidden="true" />
      </Link>
    </li>)}</ul>}
    {weak.length > 0 && <p className="queue-message"><Link className="text-link" to={`${paths.progress}#knowledge-map`}>Темы с повторными ошибками ({weak.length})</Link></p>}
  </section>
}

export function UnfinishedPractice({ model }: { model: PersonalStudyView }) {
  const { data, drafts } = model
  const pending = data.topics.flatMap(({ tasks }) => tasks.filter(({ task, id }) => !data.settledAt.has(id)
    && (drafts[task.id]?.pending || drafts[task.id]?.saved || data.practiceById.get(task.id)?.length)))
  return <section className="surface queue-card" aria-labelledby="unfinished-heading">
    <div className="queue-heading">
      <h2 className="section-kicker" id="unfinished-heading"><Code2 size={18} aria-hidden="true" />Незавершённая практика</h2>
      <Link className="text-link" to={pending.length ? `${paths.practice}?status=started` : paths.practice}>К задачам <ChevronRight size={15} aria-hidden="true" /></Link>
    </div>
    {pending.length ? <ul className="queue-list">{pending.slice(0, 2).map(({ task, theme }) => <li key={task.id}>
      <Link className="queue-row" to={paths.task(task.id)}><span className="queue-item-text"><strong><InlineCode text={task.title} /></strong><span>{theme}</span></span>
        <ChevronRight className="queue-chevron" size={16} aria-hidden="true" /></Link>
    </li>)}</ul> : <p className="queue-message">Здесь появятся задания с черновиками или незавершёнными попытками.</p>}
    {data.latestActivity && <p className="queue-message">Последняя активность · {formatStudyDate(data.latestActivity)}</p>}
  </section>
}
