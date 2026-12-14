import { modules, publishedTopics } from './catalog'
import { practiceTasks } from '@/entities/practice/catalog'
import { demoWorkbenchTask } from '@/entities/practice/demo'

export const catalogSummary = {
  modules: modules.map(({ id, title, symbol, tone, lessons }) => ({ id, title, symbol, tone, lessons: lessons.length })),
  lessons: publishedTopics.length,
  tasks: practiceTasks.length + Number(!practiceTasks.some(({ id }) => id === demoWorkbenchTask.id)),
  quizzes: publishedTopics.reduce((count, { lesson }) => count + lesson.questions.length, 0),
  interviews: publishedTopics.reduce((count, { lesson }) => count + lesson.interview.length, 0),
}
