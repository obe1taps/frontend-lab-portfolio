import { findModule } from '@/entities/curriculum/catalog'
import { javascriptTasks } from '@/entities/curriculum/javascript-basics'
import { javascriptAdvancedTasks } from '@/entities/curriculum/javascript-advanced'
import { htmlTasks } from '@/entities/curriculum/html'
import { cssTasks } from '@/entities/curriculum/css'
import { typescriptTasks } from '@/entities/curriculum/typescript'
import { reactTasks } from '@/entities/curriculum/react'
import { reduxTasks } from '@/entities/curriculum/redux-toolkit'
import { browserTasks } from '@/entities/curriculum/browser-http'
import { gitTasks } from '@/entities/curriculum/git-tools'
import { testingTasks } from '@/entities/curriculum/testing'
import { interviewTasks } from '@/entities/curriculum/interview'
import type { LessonRef } from '@/entities/curriculum/model'
import type { PracticeTask } from './model'

export const practiceTasks: readonly PracticeTask[] = [
  ...javascriptTasks, ...javascriptAdvancedTasks, ...htmlTasks, ...cssTasks, ...typescriptTasks,
  ...reactTasks, ...reduxTasks, ...browserTasks, ...gitTasks,
  ...testingTasks, ...interviewTasks,
]

export function findPracticeTask(taskId: string | undefined) {
  return practiceTasks.find((task) => task.id === taskId)
}

export function getLessonTasks({ moduleId, lessonId }: LessonRef) {
  return practiceTasks.filter((task) => task.moduleId === moduleId && task.lessonId === lessonId)
}

export function getTaskSequence(task: PracticeTask) {
  const module = findModule(task.moduleId)
  const lesson = module?.lessons.find((lesson) => lesson.id === task.lessonId)
  const tasks = getLessonTasks(task)
  const index = tasks.findIndex((item) => item.id === task.id)
  if (!module || !lesson || index < 0) return

  const lessonIndex = module.lessons.indexOf(lesson)
  const nextLesson = module.lessons.slice(lessonIndex + 1).find(({ status }) => status === 'ready')
  return { lesson, tasks, index, previous: tasks[index - 1], next: tasks[index + 1], nextLesson }
}
