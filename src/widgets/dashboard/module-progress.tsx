import { ChartNoAxesColumnIncreasing, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { modules, publishedTopics, type PublishedTopic } from '@/entities/curriculum/catalog'
import { lessonKey, useProgress, type LearningRecord } from '@/entities/learning-progress/model'
import { formatStudyDate, lessonProgress, summarizeProgress } from '@/entities/learning-progress/selectors'
import { paths } from '@/shared/config/paths'
import { ProgressMeter } from '@/shared/ui/progress-meter'

function TopicStatus({ topic: { lesson, ref }, record }: { topic: PublishedTopic; record: LearningRecord }) {
  const { readAt, attempts, latest } = lessonProgress(record, ref)
  return (
    <li>
      <Link className="text-link" to={paths.lesson(ref.moduleId, ref.lessonId)}>{lesson.title}</Link>
      <p className="study-muted">{readAt ? `Теория прочитана · ${formatStudyDate(readAt)}` : 'Теория ожидает изучения'}</p>
      {latest ? <details className="progress-attempts">
        <summary>{`Тест: ${latest.score} из ${latest.total} · Попыток: ${attempts.length}`}</summary>
        <ol>{attempts.map((attempt, index) => <li key={attempt.id ?? index}>
          <time dateTime={attempt.submittedAt}>{formatStudyDate(attempt.submittedAt)}</time> · {attempt.score} из {attempt.total} · Ошибок: {attempt.incorrectQuestionIds.length}
        </li>)}</ol>
      </details> : <p className="study-muted">Тест ожидает прохождения</p>}
    </li>
  )
}

export function ModuleProgress() {
  const record = useProgress((state) => state.record)
  return (
    <section className="surface queue-card" aria-labelledby="module-progress-heading">
      <div className="queue-heading">
        <h2 className="section-kicker" id="module-progress-heading"><ChartNoAxesColumnIncreasing size={18} aria-hidden="true" />По модулям</h2>
      </div>
      <ul className="progress-modules">
        {modules.map((module) => {
          const topics = publishedTopics.filter((topic) => topic.module.id === module.id)
          const { published, read, tested, mistakes } = summarizeProgress(record, module.id)
          return <li key={module.id}>
            <details className="progress-module">
              <summary>
                <ChevronRight size={17} aria-hidden="true" />
                <span>
                  <strong>{module.title}</strong>
                  <span className="progress-module-meta">
                    <span>Опубликовано: {published}</span><span>Прочитано: {read}</span>
                    <span>Тестов: {tested}</span><span>Ошибок к повторению: {mistakes}</span>
                  </span>
                  {published > 0 && <ProgressMeter compact label={`Прочитанная теория: ${module.title}`} value={read} max={published} />}
                </span>
              </summary>
              {topics.length ? <ul className="progress-topics">
                {topics.map((topic) => <TopicStatus key={lessonKey(topic.ref)} topic={topic} record={record} />)}
              </ul> : <p className="study-muted">Материал готовится.</p>}
            </details>
          </li>
        })}
      </ul>
    </section>
  )
}
