import type { AnalysisTaskMaterial } from '@/entities/practice/model'
import type { Difficulty } from './model'
import { analysisExercise } from './material'

export function markupExercise(
  id: string, title: string, difficulty: Difficulty, description: string,
  criteria: readonly string[], hint: string, solution: NonNullable<AnalysisTaskMaterial['solution']>, explanation: string,
): AnalysisTaskMaterial {
  return { ...analysisExercise(id, title, difficulty, description, criteria, explanation, solution), hint }
}
