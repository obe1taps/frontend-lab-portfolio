import { buildDailyPlan } from '@/entities/learning-progress/personal-study'
import type { LessonRef } from '@/entities/curriculum/model'
import type { PersonalStudyView } from '@/features/study/personal-data'

export function addInterviewRecommendation(model: PersonalStudyView, ref: LessonRef) {
  const { data, today, record, drafts, settings, save } = model
  const topic = data.topics.find(({ ref: current }) => current.moduleId === ref.moduleId && current.lessonId === ref.lessonId)
  if (!topic) return 'Тема недоступна в программе.'
  const activity = topic.readAt ? topic.quiz : topic.theory
  const minutes = topic.readAt ? 8 : 12
  const saved = record.study?.[`plan:${today}`]?.entry
  const plan = saved?.kind === 'plan' ? saved : buildDailyPlan(data, record, drafts, settings, today)
  if (plan.items.some(({ id }) => id === activity.id) && !plan.finished) return 'Тема уже в сегодняшнем плане.'
  const action = record.study?.[`plan-action:${today}:${activity.id}`]?.entry
  if (!plan.finished && !action && plan.items.length < 35 && plan.items.reduce((sum, item) => sum + item.minutes, 0) + minutes <= plan.minutes) {
    save({ ...plan, items: [...plan.items, { id: activity.id, minutes, reason: 'Добавлено из разбора интервью' }] })
    return 'Добавлено в сегодняшний план.'
  }
  if (action?.kind === 'plan-action' && action.status === 'postpone') return 'Тема уже в рекомендациях для следующего плана.'
  save({ kind: 'plan-action', date: today, activity: activity.id, status: 'postpone' })
  return 'Тема добавлена в рекомендации для следующего плана.'
}
