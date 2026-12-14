import { markupSection } from '../material'
import { markupExercise } from '../markup-exercise'
import type { ReadyLesson, TheorySection } from '../model'

export function topic(lesson: Omit<ReadyLesson, 'status' | 'order'>) {
  return { ...lesson, status: 'ready' as const }
}

export function section(
  id: string, title: string, theory: string, example: readonly [string, string, ...string[]],
): TheorySection {
  return markupSection('typescript', id, title, theory, example)
}

export function exercise(
  id: string, title: string, difficulty: ReadyLesson['difficulty'], description: string,
  criteria: readonly string[], hint: string, code: string, explanation: string,
) {
  return markupExercise(id, title, difficulty, description, criteria, hint, { language: 'typescript', code }, explanation)
}
