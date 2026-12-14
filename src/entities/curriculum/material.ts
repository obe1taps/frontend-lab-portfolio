import type { AnalysisTaskMaterial, CodeTaskMaterial, PracticeTask, TaskCase, TaskMaterial } from '@/entities/practice/model'
import type { Difficulty, LessonRef, LessonSnippetLanguage, QuizQuestion, TheorySection } from './model'

export function single(id: string, prompt: string, options: readonly string[], correct: number, explanation: string): QuizQuestion {
  return { id, kind: 'single', prompt, options, correct, explanation }
}

export function multiple(id: string, prompt: string, options: readonly string[], correct: readonly number[], explanation: string): QuizQuestion {
  return { id, kind: 'multiple', prompt, options, correct, explanation }
}

export function output(id: string, prompt: string, code: string, options: readonly string[], correct: number, explanation: string): QuizQuestion {
  return { id, kind: 'output', prompt, code, options, correct, explanation }
}

export function section(
  id: string, title: string, theory: string, [sampleTitle, code, ...steps]: readonly [string, string, ...string[]],
): TheorySection {
  return { id, title, blocks: [
    ...theory.split('\n\n').map((text) => ({ kind: 'paragraph' as const, text })),
    { kind: 'example', title: sampleTitle, code, steps },
  ] }
}

export function exercise(
  id: string, title: string, difficulty: Difficulty, description: string,
  criteria: readonly string[], cases: readonly [TaskCase, ...TaskCase[]], solution: string, explanation: string,
  policy?: Pick<CodeTaskMaterial, 'preserveInputs' | 'freshResult' | 'promiseResult' | 'comparison'>,
): CodeTaskMaterial {
  return { id, title, difficulty, description, criteria, cases, solution, explanation, ...policy }
}

export function markupSection(
  language: LessonSnippetLanguage, id: string, title: string, theory: string,
  [sampleTitle, code, ...steps]: readonly [string, string, ...string[]],
): TheorySection {
  return { id, title, blocks: [
    { kind: 'paragraph', text: theory },
    { kind: 'example', title: sampleTitle, code, steps, language },
  ] }
}

export function analysisExercise(
  id: string, title: string, difficulty: Difficulty, description: string,
  criteria: readonly string[], explanation: string, solution?: AnalysisTaskMaterial['solution'],
): AnalysisTaskMaterial {
  return { kind: 'analysis', id, title, difficulty, description, criteria, explanation, solution }
}

export function attachExercises(ref: LessonRef, tasks: readonly TaskMaterial[]): readonly PracticeTask[] {
  return tasks.map((task) => ({ ...task, ...ref }))
}
