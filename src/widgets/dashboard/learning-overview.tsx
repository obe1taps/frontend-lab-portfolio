import { BookOpen, ChevronRight, Clock3, Target } from 'lucide-react'
import { Link } from 'react-router'
import { publishedTopics } from '@/entities/curriculum/catalog'
import { lessonKey, useProgress } from '@/entities/learning-progress/model'
import { summarizeProgress } from '@/entities/learning-progress/selectors'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { ProgressMeter } from '@/shared/ui/progress-meter'

export function ContinueLearning() {
  const current = useProgress(({ record }) => record.currentLesson)
  const topic = publishedTopics.find(({ ref }) => current && lessonKey(ref) === lessonKey(current)) ?? publishedTopics[0]

  if (!topic) return null
  const { module, lesson, ref: { moduleId, lessonId } } = topic

  return (
    <section className="surface continue-card continue-compact" aria-labelledby="continue-heading">
      <div className="continue-copy">
        <h2 id="continue-heading" className="section-kicker"><BookOpen size={17} aria-hidden="true" /> Продолжить обучение</h2>
        <p className="current-module"><span className={`module-chip tone-${module.tone}`} aria-hidden="true">{module.symbol}</span>{module.title}</p>
        <h3>{lesson.title}</h3>
        <p className="current-duration"><Clock3 size={14} aria-hidden="true" /> {lesson.durationMinutes} мин</p>
      </div>
      <Button asChild><Link to={paths.lesson(moduleId, lessonId)}>Открыть урок <ChevronRight size={17} aria-hidden="true" /></Link></Button>
    </section>
  )
}

export function OverallProgress({ showLink = true }: { showLink?: boolean }) {
  const record = useProgress((state) => state.record)
  const { read, published } = summarizeProgress(record)
  const percentage = published ? Math.round(read / published * 100) : 0

  return (
    <section className="surface overall-card" aria-labelledby="overall-heading">
      <h2 className="section-kicker" id="overall-heading"><Target size={17} aria-hidden="true" /> Общий прогресс</h2>
      <div className="overall-number"><strong>{percentage}<span>%</span></strong><span>доступной теории</span></div>
      <ProgressMeter label="Прочитано из опубликованных уроков" value={read} max={published || 1} />
      <p>{read} из {published} уроков прочитано</p>
      {showLink && <Link className="text-link" to={paths.progress}>Подробнее о прогрессе <ChevronRight size={16} aria-hidden="true" /></Link>}
    </section>
  )
}

export function LearningStats({ solved }: { solved: number }) {
  const record = useProgress((state) => state.record)
  const { tested, mistakes } = summarizeProgress(record)

  return (
    <section className="surface queue-card learning-stats" aria-labelledby="learning-stats-heading">
      <h2 className="section-kicker" id="learning-stats-heading">Статистика обучения</h2>
      <dl className="practice-metrics">
        <div><dt>Уроков с самопроверкой</dt><dd>{tested}</dd></div>
        <div><dt>Решено учебных задач</dt><dd>{solved}</dd></div>
        <div><dt>Ошибки в последних самопроверках</dt><dd>{mistakes}</dd></div>
      </dl>
      <Link className="text-link" to={`${paths.progress}?tab=practice`}>Практические результаты <ChevronRight size={16} aria-hidden="true" /></Link>
    </section>
  )
}
