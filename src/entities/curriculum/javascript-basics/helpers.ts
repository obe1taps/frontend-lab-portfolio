import type { TheoryBlock } from '../model'
import type { PracticeTask, TaskMaterial } from '@/entities/practice/model'
import { attachExercises } from '../material'

export { multiple, output, single } from '../material'

export const jsBasicsId = 'javascript-basics'

export function paragraph(text: string): TheoryBlock { return { kind: 'paragraph', text } }
export function note(text: string): TheoryBlock { return { kind: 'note', text } }
export function example(title: string, code: string, ...steps: string[]): TheoryBlock {
  return { kind: 'example', title, code, steps }
}
export function table(caption: string, headers: readonly string[], rows: readonly (readonly string[])[]): TheoryBlock {
  return { kind: 'table', caption, headers, rows }
}

export function exercises(lessonId: string, tasks: readonly TaskMaterial[]): readonly PracticeTask[] {
  return attachExercises({ moduleId: jsBasicsId, lessonId }, tasks)
}
