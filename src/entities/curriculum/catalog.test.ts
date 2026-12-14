import { execFileSync } from 'node:child_process'
import { runInNewContext } from 'node:vm'
import { resolve } from 'node:path'
import ts from 'typescript'
import { parse as parseYaml } from 'yaml'
import { describe, expect, it } from 'vitest'
import { findLesson, findModule, modules, publishedTopics } from './catalog'
import { correctOptions, gradeQuiz } from './quiz'
import { getLessonTasks, practiceTasks } from '@/entities/practice/catalog'

function fixtureContext(values: Record<string, unknown> = {}, log: (value: unknown) => void = () => {}) {
  return {
    ...values,
    console: { log },
    document: document.implementation.createHTMLDocument(),
    Element, Event, URL, structuredClone, queueMicrotask, setTimeout, clearTimeout,
  }
}

function runModule(code: string, files: Readonly<Record<string, string>>) {
  let entry = code
  for (const [filename, content] of Object.entries(files)) {
    const url = `data:text/javascript;base64,${Buffer.from(content).toString('base64')}`
    entry = entry.replaceAll(`'./${filename}'`, JSON.stringify(url))
  }
  const stdout = execFileSync(process.execPath, ['--input-type=module', '--eval', entry], {
    encoding: 'utf8', timeout: 3000, windowsHide: true,
  })
  return stdout.replace(/\r?\n$/, '').split(/\r?\n/)
}

function checkMarkup(code: string, language: 'xml' | 'css') {
  if (language === 'xml') {
    const parsed = new DOMParser().parseFromString(code, 'text/html')
    expect(parsed.head.children.length + parsed.body.children.length, code).toBeGreaterThan(0)
    const ids = [...parsed.querySelectorAll('[id]')].map((node) => node.id)
    expect(new Set(ids).size, code).toBe(ids.length)
    for (const label of parsed.querySelectorAll<HTMLLabelElement>('label[for]')) {
      expect(label.control, code).not.toBeNull()
    }
    return
  }
  const sheet = document.createElement('style')
  sheet.textContent = code
  document.head.append(sheet)
  try {
    expect(sheet.sheet?.cssRules.length, code).toBeGreaterThan(0)
  } finally {
    sheet.remove()
  }
}

describe('Учебная модель', () => {
  it('публикует все 25 тем основ JavaScript в заданном порядке', () => {
    const topics = findModule('javascript-basics')?.lessons ?? []
    expect(topics).toHaveLength(25)
    expect(new Set(topics.map(({ id }) => id)).size).toBe(25)
    expect(topics.map(({ order }) => order)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1))
    expect(topics.every(({ status }) => status === 'ready')).toBe(true)
  })

  it('публикует полную программу из 11 модулей и сохраняет исходные идентификаторы', () => {
    expect(modules.map(({ id, lessons }) => [id, lessons.length])).toEqual([
      ['javascript-basics', 25], ['javascript-advanced', 22], ['html', 12], ['css', 20],
      ['typescript', 18], ['react', 8], ['redux-toolkit', 4], ['web-tools', 6],
      ['git-tools', 5], ['testing', 4], ['interview', 7],
    ])
    for (const module of modules) {
      expect(module.lessons).toHaveLength(module.plannedLessons)
      expect(module.lessons.every(({ status }) => status === 'ready')).toBe(true)
    }
    expect(new Set(publishedTopics.map(({ lesson }) => lesson.id)).size).toBe(publishedTopics.length)
    expect(publishedTopics.reduce((total, { lesson }) => total + lesson.questions.length, 0)).toBe(662)
    expect(publishedTopics.reduce((total, { lesson }) => total + lesson.interview.length, 0)).toBe(268)
    expect(practiceTasks).toHaveLength(405)
    expect(findLesson('html', 'semantics')?.status).toBe('ready')
    expect(findModule('web-tools')?.title).toBe('Браузер, HTTP и API')
  })

  it('сохраняет уникальность модулей, тем, секций и связанных ссылок', () => {
    expect(new Set(modules.map(({ id }) => id)).size).toBe(modules.length)
    for (const module of modules) {
      expect(new Set(module.lessons.map(({ id }) => id)).size).toBe(module.lessons.length)
      expect(module.lessons.map(({ order }) => order)).toEqual(module.lessons.map((_, index) => index + 1))
    }
    for (const { lesson, module } of publishedTopics) {
      expect(new Set(lesson.sections.map(({ id }) => id)).size).toBe(lesson.sections.length)
      for (const ref of lesson.related ?? []) {
        expect(findLesson(ref.moduleId, ref.lessonId)?.status).toBe('ready')
      }
      for (const ref of lesson.prerequisites ?? []) {
        const prior = findLesson(ref.moduleId, ref.lessonId)
        expect(prior?.status, lesson.id).toBe('ready')
        if (ref.moduleId === module.id) expect(prior?.order, lesson.id).toBeLessThan(lesson.order)
      }
    }
  })

  it.each(publishedTopics)('содержит теорию, тест, задачи и ссылки для темы $lesson.id', async ({ lesson, ref }) => {
    const tasks = getLessonTasks(ref)
    expect(lesson.sections.length).toBeGreaterThanOrEqual(3)
    expect(lesson.sections.flatMap(({ blocks }) => blocks).filter(({ kind }) => kind === 'example').length).toBeGreaterThanOrEqual(3)
    expect(lesson.questions.length).toBeGreaterThanOrEqual(5)
    expect(lesson.questions.length).toBeLessThanOrEqual(8)
    expect(new Set(lesson.questions.map(({ id }) => id)).size).toBe(lesson.questions.length)
    expect(lesson.interview.length).toBeGreaterThanOrEqual(2)
    expect(lesson.interview.length).toBeLessThanOrEqual(4)
    expect(lesson.sources.every(({ url }) => url.startsWith('https://'))).toBe(true)
    expect(tasks.length).toBeGreaterThanOrEqual(3)
    expect(tasks.length).toBeLessThanOrEqual(6)
    expect(tasks.map(({ difficulty }) => ['beginner', 'basic', 'challenge'].indexOf(difficulty))).toEqual(
      tasks.map(({ difficulty }) => ['beginner', 'basic', 'challenge'].indexOf(difficulty)).sort((a, b) => a - b),
    )
    for (const block of lesson.sections.flatMap(({ blocks }) => blocks)) {
      if (block.kind !== 'example') continue
      if (block.language === 'xml' || block.language === 'css') {
        checkMarkup(block.code, block.language)
        continue
      }
      if (block.language === 'http') {
        expect(block.code).toMatch(/^(?:[A-Z]+ \S+ HTTP\/1\.1|HTTP\/1\.1 [1-5]\d\d)(?: |\n|$)/)
        continue
      }
      if (block.language === 'yaml') {
        expect(parseYaml(block.code)).toBeTruthy()
        continue
      }
      if (block.language) continue
      const logs: unknown[] = block.modules ? runModule(block.code, block.modules) : []
      if (!block.modules) {
        await runInNewContext(block.code, fixtureContext({}, (value) => logs.push(value)), { timeout: 1000 })
      }
      const outputs = block.code.split('\n').filter((line) => line.includes('console.log('))
      expect(logs, block.title).toHaveLength(outputs.length)
      outputs.forEach((line, index) => {
        const comment = line.match(/\s\/\/\s*(.*)$/)?.[1]?.trim()
        if (comment) expect(String(logs[index]), block.title).toBe(comment)
      })
    }
    for (const question of lesson.questions) {
      expect(correctOptions(question).every((index) => !!question.options[index])).toBe(true)
      if (question.kind === 'output') {
        const actual: unknown[] = []
        await runInNewContext(question.code, fixtureContext({}, (value) => actual.push(value)), { timeout: 1000 })
        expect(actual).toHaveLength(1)
        expect(String(actual[0])).toBe(question.options[question.correct])
      }
    }
  })

  it('проверяет ответы задач и сохранность входных данных', async () => {
    expect(new Set(practiceTasks.map(({ id }) => id)).size).toBe(practiceTasks.length)
    for (const task of practiceTasks) {
      expect(findLesson(task.moduleId, task.lessonId)?.status).toBe('ready')
      if (task.kind === 'analysis') {
        const sample = task.solution
        if (sample && (sample.language === 'xml' || sample.language === 'css')) checkMarkup(sample.code, sample.language)
        continue
      }
      for (const { inputs, expected } of task.cases) {
        const context: Record<string, unknown> = fixtureContext(structuredClone(inputs))
        const actual: unknown = await runInNewContext(`${task.solution}\nresult`, context, { timeout: 1000 })
        expect(structuredClone(actual), task.id).toEqual(expected)
        if (task.preserveInputs) {
          for (const [key, value] of Object.entries(inputs)) {
            if (value !== null && typeof value === 'object') expect(context[key], `${task.id}: ${key}`).toEqual(value)
          }
        }
      }
    }
  }, 20_000)

  it('проверяет типизацию примеров и практики TypeScript в строгом режиме', () => {
    const examples = publishedTopics.flatMap(({ lesson }) => lesson.sections.flatMap(({ blocks }) => blocks.flatMap((block) =>
      block.kind === 'example' && (block.language === 'typescript' || block.language === 'tsx')
        ? [{ label: lesson.id, ...block }] : [],
    )))
    const solutions = practiceTasks.flatMap((task) =>
      task.kind === 'analysis' && task.solution && (task.solution.language === 'typescript' || task.solution.language === 'tsx')
        ? [{ label: task.id, ...task.solution }] : [],
    )
    const options: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      types: [],
      strict: true,
      noEmit: true,
      skipLibCheck: true,
    }
    const files = new Map([...examples, ...solutions].map(({ label, code, language }, index) => [
      resolve('src/entities/curriculum/__verification__', `${label}-${index}.${language === 'tsx' ? 'tsx' : 'ts'}`),
      `${code}\nexport {}\n`,
    ]))
    const host = ts.createCompilerHost(options)
    const defaultGetSource = host.getSourceFile.bind(host)
    host.getSourceFile = (name, ...args) => {
      const code = files.get(resolve(name))
      return code === undefined ? defaultGetSource(name, ...args) : ts.createSourceFile(name, code, args[0])
    }
    const program = ts.createProgram([...files.keys()], options, host)
    const diagnostics = ts.getPreEmitDiagnostics(program)
    expect(diagnostics.map((entry) => `${entry.file?.fileName}: ${ts.flattenDiagnosticMessageText(entry.messageText, '\n')}`)).toEqual([])
  }, 15000)
})

describe('Оценка ответов', () => {
  it('учитывает точный набор вариантов в любом порядке и сохраняет идентификаторы ошибок', () => {
    const lesson = findLesson('javascript-basics', 'variables')
    if (lesson?.status !== 'ready') throw new Error('Готовый урок отсутствует')
    const answers = Object.fromEntries(lesson.questions.map((question) => [question.id, [...correctOptions(question)].reverse()]))
    expect(gradeQuiz(lesson.questions, answers)).toEqual({ score: 6, total: 6, incorrectQuestionIds: [] })
    expect(gradeQuiz(lesson.questions, { ...answers, reassign: [0], counter: [0] })).toEqual({
      score: 4, total: 6, incorrectQuestionIds: ['reassign', 'counter'],
    })
    expect(gradeQuiz(lesson.questions, { ...answers, reassign: [0, 1, 2] })?.score).toBe(5)
    expect(gradeQuiz(lesson.questions, { ...answers, reassign: [0, 0] })).toBeUndefined()
    expect(gradeQuiz(lesson.questions, { ...answers, counter: [99] })).toBeUndefined()
    expect(gradeQuiz(lesson.questions, {})).toBeUndefined()
  })
})
