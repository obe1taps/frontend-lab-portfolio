import { describe, expect, it } from 'vitest'
import { findLesson, modules, publishedTopics } from './catalog'
import { correctOptions, gradeQuiz } from './quiz'
import { practiceTasks } from '@/entities/practice/catalog'
import { getPracticeFormat, getWorkbenchStarter } from '@/entities/practice/execution'
import { formatExerciseValue } from '@/entities/practice/model'
import { getPlaygroundTask, playgroundTaskIds } from '@/entities/practice/playground-catalog'
import { getTypeScriptTask } from '@/entities/practice/typescript-catalog'

const stableId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const identifier = /^[A-Za-z_$][\w$]*$/
const snippetFiles = {
  typescript: 'solution.ts',
  tsx: 'solution.tsx',
  xml: 'index.html',
  css: 'styles.css',
  bash: 'commands.sh',
  yaml: 'solution.yml',
  http: 'solution.txt',
  plaintext: 'solution.txt',
} as const

function normalize(text: string) {
  return text.trim().replace(/\s+/g, ' ')
}

function supportedValue(value: unknown): boolean {
  if (value == null || ['string', 'number', 'boolean'].includes(typeof value)) return true
  if (Array.isArray(value)) return Array.from(value.keys()).every((index) => Object.hasOwn(value, index) && supportedValue(value[index]))
  if (typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return false
  return Object.values(value).every(supportedValue)
}

describe('Целостность практического каталога', () => {
  it.each(modules)('сверяет задания модуля $id', ({ id }) => {
    const tasks = practiceTasks.filter((task) => task.moduleId === id)
    expect(tasks.length).toBeGreaterThan(0)
    for (const task of tasks) {
      expect(task.id, task.id).toMatch(stableId)
      expect(findLesson(task.moduleId, task.lessonId)?.status, task.id).toBe('ready')
      expect(task.title.trim(), task.id).not.toBe('')
      expect(task.description.trim(), task.id).not.toBe('')
      expect(task.explanation.trim(), task.id).not.toBe('')
      expect(task.criteria.length && task.criteria.every((line) => line.trim()), task.id).toBe(true)
      const format = getPracticeFormat(task)
      if (task.kind === 'analysis') {
        for (const example of [task.starter, task.solution]) {
          if (example) {
            expect(example.code.trim(), task.id).not.toBe('')
            expect(Object.hasOwn(snippetFiles, example.language), task.id).toBe(true)
          }
        }
        const source = task.starter?.language ?? task.solution?.language ?? 'plaintext'
        const playground = getPlaygroundTask(task.id)
        const typed = getTypeScriptTask(task.id)
        expect(format.fileName, task.id).toBe(typed?.entryFile ?? (playground ? Object.keys(playground.starter)[0] : snippetFiles[source]))
        if (typed) expect(typed.starter[format.fileName as keyof typeof typed.starter]?.trim(), task.id).toBeTruthy()
        if (task.starter || format.language !== 'plaintext') {
          expect(getWorkbenchStarter(task).trim(), task.id).not.toBe('')
        }
        continue
      }

      expect(format.fileName, task.id).toBe('solution.js')
      expect(task.cases.length, task.id).toBeGreaterThan(0)
      expect(task.cases.length, task.id).toBeLessThanOrEqual(24)
      expect(task.solution.trim(), task.id).not.toBe('')
      expect(getWorkbenchStarter(task).trim(), task.id).not.toBe('')
      const keys = new Set<string>()
      const bindings = Object.keys(task.cases[0].inputs).sort()
      for (const fixture of task.cases) {
        expect(Object.hasOwn(fixture, 'expected'), task.id).toBe(true)
        expect(supportedValue(fixture.expected) && supportedValue(fixture.inputs), task.id).toBe(true)
        expect(Object.keys(fixture.inputs).sort(), task.id).toEqual(bindings)
        expect(bindings.every((name) => identifier.test(name) && name !== 'result'), task.id).toBe(true)
        const signature = JSON.stringify(bindings.map((key) => formatExerciseValue(fixture.inputs[key])))
        expect(keys.has(signature), task.id).toBe(false)
        keys.add(signature)
      }
      if (task.preserveInputs || task.freshResult) {
        expect(task.cases.some(({ inputs }) => Object.values(inputs).some((value) => value !== null && typeof value === 'object')), task.id).toBe(true)
      }
      if (task.comparison === 'json') {
        for (const { expected } of task.cases) {
          expect(typeof expected, task.id).toBe('string')
          expect(() => JSON.parse(String(expected)), task.id).not.toThrow()
        }
      }
    }
  })

  it('связывает форматы предпросмотра с опубликованными заданиями и описывает каждый критерий', () => {
    for (const id of playgroundTaskIds) {
      const task = practiceTasks.find((item) => item.id === id)
      const playground = getPlaygroundTask(id)!
      expect(task?.kind, id).toBe('analysis')
      expect(['html', 'css'], id).toContain(task?.moduleId)
      expect(Object.values(playground.starter).every((source) => !!source?.trim()), id).toBe(true)
      expect(playground.checks.length + (playground.manual?.length ?? 0), id).toBeGreaterThan(0)
      expect(new Set(playground.checks.map((rule) => rule.label)).size, id).toBe(playground.checks.length)
      for (const rule of playground.checks) {
        expect(rule.label.trim() && rule.expected.trim(), id).toBeTruthy()
        expect(rule.width, id).toBeGreaterThanOrEqual(220)
        expect(rule.width, id).toBeLessThanOrEqual(1440)
      }
    }
  })

  it('проверяет варианты, объяснения и оценивание каждого опубликованного вопроса', () => {
    for (const { lesson } of publishedTopics) {
      const prompts = lesson.questions.map((question) => JSON.stringify([
        normalize(question.prompt).toLowerCase(),
        question.kind === 'output' ? question.code.trim() : '',
      ]))
      expect(new Set(prompts).size, lesson.id).toBe(prompts.length)
      const interviewPrompts = lesson.interview.map(({ question }) => normalize(question).toLowerCase())
      expect(new Set(interviewPrompts).size, lesson.id).toBe(interviewPrompts.length)
      expect(lesson.interview.every(({ question, answer }) => question.trim() && answer.trim()), lesson.id).toBe(true)
      for (const q of lesson.questions) {
        const id = `${lesson.id}/${q.id}`
        const correct = correctOptions(q)
        expect(q.prompt.trim() && q.explanation.trim(), id).toBeTruthy()
        expect(q.options.length, id).toBeGreaterThanOrEqual(2)
        expect(new Set(q.options.map(normalize)).size, id).toBe(q.options.length)
        expect(q.options.every((option) => option.trim()), id).toBe(true)
        expect(new Set(correct).size, id).toBe(correct.length)
        expect(correct.length > 0 && correct.every((index) => Number.isInteger(index) && index >= 0 && index < q.options.length), id).toBe(true)
        expect(gradeQuiz([q], { [q.id]: correct })?.score, id).toBe(1)
        const distractor = q.options.findIndex((_, index) => !correct.includes(index))
        if (distractor >= 0) expect(gradeQuiz([q], { [q.id]: [distractor] })?.score, id).toBe(0)
      }
    }
  })
})
