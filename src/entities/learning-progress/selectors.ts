import { modules, publishedTopics } from '@/entities/curriculum/catalog'
import type { LessonRef } from '@/entities/curriculum/model'
import { lessonKey, type LearningRecord } from './model'

export function lessonProgress(record: LearningRecord, ref: LessonRef) {
  const key = lessonKey(ref)
  const attempts = record.attempts[key] ?? []
  return { readAt: record.readAt[key], bookmarkedAt: record.bookmarks[key], attempts, latest: attempts.at(-1) }
}

export function reviewTopics(record: LearningRecord) {
  return publishedTopics.flatMap((topic) => {
    const { latest } = lessonProgress(record, topic.ref)
    if (!latest?.incorrectQuestionIds.length) return []
    const questions = topic.lesson.questions.filter(({ id }) => latest.incorrectQuestionIds.includes(id))
    return [{ ...topic, latest, questions }]
  })
}

export function summarizeProgress(record: LearningRecord, moduleId?: string) {
  const topics = moduleId ? publishedTopics.filter((topic) => topic.module.id === moduleId) : publishedTopics
  const progress = topics.map(({ ref }) => lessonProgress(record, ref))
  return {
    published: topics.length,
    read: progress.filter(({ readAt }) => readAt !== undefined).length,
    tested: progress.filter(({ latest }) => latest !== undefined).length,
    attempts: progress.reduce((total, current) => total + current.attempts.length, 0),
    mistakes: progress.reduce((total, { latest }) => total + (latest?.incorrectQuestionIds.length ?? 0), 0),
  }
}

export function getBookmarks(record: LearningRecord) {
  return modules.flatMap((module) => module.lessons.flatMap((lesson) => {
    const ref = { moduleId: module.id, lessonId: lesson.id }
    const bookmarkedAt = record.bookmarks[lessonKey(ref)]
    return bookmarkedAt && lesson.status !== 'planned' ? [{ ref, lesson, module, bookmarkedAt }] : []
  })).sort((a, b) => b.bookmarkedAt.localeCompare(a.bookmarkedAt))
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' })

export function formatStudyDate(date: string) {
  return dateFormatter.format(new Date(date))
}
