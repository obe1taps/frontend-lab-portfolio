import type { ExerciseValue, TaskCase, TaskMaterial } from '@/entities/practice/model'
import type { InterviewQuestion, LessonRef, ReadyLesson } from './model'

export interface JavaScriptTopic {
  lesson: Omit<ReadyLesson, 'order'>
  tasks: readonly TaskMaterial[]
}

export function basicRef(lessonId: string): LessonRef {
  return { moduleId: 'javascript-basics', lessonId }
}

export function advancedRef(lessonId: string): LessonRef {
  return { moduleId: 'javascript-advanced', lessonId }
}

export function fixture(inputs: TaskCase['inputs'], expected: ExerciseValue): TaskCase {
  return { inputs, expected }
}

export function open(question: string, answer: string, criteria: readonly string[], mistakeTitle: string): InterviewQuestion {
  return { question, answer, criteria, mistakeTitles: [mistakeTitle] }
}
