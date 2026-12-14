import { maxSourceLength } from '@/shared/lib/code-execution/protocol'
import { codingOutcome, gradeAnalysis, needsGrade } from './evaluation'
import {
  answerLimit, durations, formats, itemLabels, levels, maxQuestions, maxTasks, modes, sessionLimit, statuses,
  type CodingSubmission, type Grade, type InterviewAnswer, type InterviewConfig, type InterviewItem, type InterviewSession,
} from './model'
import { technologies } from './catalog'

export function newInterview(owner: string, config: InterviewConfig, items: InterviewItem[], now = Date.now(), id = crypto.randomUUID()): InterviewSession {
  return { version: 1, id, owner, config, items, answers: {}, index: 0, status: 'active', startedAt: now, enteredAt: now, pausedMs: 0 }
}

export function interviewElapsed(session: InterviewSession, now: number) {
  return Math.max(0, (session.endedAt ?? session.pausedAt ?? now) - session.startedAt - session.pausedMs)
}

export function timeLabel(milliseconds: number, countdown = false) {
  const seconds = (countdown ? Math.ceil : Math.floor)(milliseconds / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function remainingTime(session: InterviewSession, now: number) {
  return session.config.duration ? Math.max(0, session.config.duration * 60_000 - interviewElapsed(session, now)) : undefined
}

function answerAt(session: InterviewSession, id: string, update: Partial<InterviewAnswer>) {
  return { ...session, answers: { ...session.answers, [id]: { ...session.answers[id], ...update } } }
}

function recordTime(session: InterviewSession, now: number) {
  const item = session.items[session.index]
  return item ? answerAt(session, item.id, { elapsed: (session.answers[item.id]?.elapsed ?? 0) + Math.max(0, now - session.enteredAt) }) : session
}

function finish(session: InterviewSession, status: 'completed' | 'interrupted' | 'expired', now: number): InterviewSession {
  const at = session.pausedAt ?? now
  const recorded = recordTime(session, at)
  return { ...recorded, status, endedAt: now, pausedAt: undefined, pausedMs: session.pausedMs + Math.max(0, now - at) }
}

export function expireInterview(session: InterviewSession, now: number) {
  if (session.status !== 'active' || remainingTime(session, now) !== 0) return session
  return finish(session, 'expired', session.startedAt + session.pausedMs + session.config.duration * 60_000)
}

export type InterviewResponse =
  | { kind: 'state'; state: NonNullable<InterviewAnswer['state']> }
  | { kind: 'submit'; submission: CodingSubmission }

export type InterviewAction = InterviewResponse
  | { kind: 'text' | 'source'; value: string }
  | { kind: 'resolve'; itemId: string; response: InterviewResponse }
  | { kind: 'continue'; itemId: string }
  | { kind: 'move'; index: number }
  | { kind: 'pause' | 'resume' | 'expire' }
  | { kind: 'finish'; interrupted?: boolean }
  | { kind: 'grade'; id: string; grade: Grade }

function continueInterview(session: InterviewSession, now: number) {
  return session.index === session.items.length - 1 ? finish(session, 'completed', now)
    : { ...recordTime(session, now), index: session.index + 1, enteredAt: now }
}

export function changeInterview(previous: InterviewSession, action: InterviewAction, now: number): InterviewSession {
  const session = expireInterview(previous, now)
  if (action.kind === 'grade') {
    const item = session.items.find(({ id }) => id === action.id)
    const answer = session.answers[action.id]
    return session.status !== 'active' && item && needsGrade(item, answer)
      ? answerAt(session, action.id, { grade: action.grade }) : session
  }
  if (session.status !== 'active') return session
  if (action.kind === 'finish') return finish(session, action.interrupted ? 'interrupted' : 'completed', now)
  if (action.kind === 'pause' && session.config.mode === 'training' && session.pausedAt === undefined) {
    return { ...recordTime(session, now), pausedAt: now, enteredAt: now }
  }
  if (action.kind === 'resume' && session.pausedAt !== undefined) {
    return { ...session, pausedAt: undefined, enteredAt: now, pausedMs: session.pausedMs + Math.max(0, now - session.pausedAt) }
  }
  if (session.pausedAt !== undefined) return session
  const item = session.items[session.index]
  if (!item) return session
  const answer = session.answers[item.id]
  switch (action.kind) {
    case 'resolve': {
      if (action.itemId !== item.id || answer?.state) return session
      const resolved = changeInterview(session, action.response, now)
      if (resolved === session) return session
      return session.config.mode === 'strict' || (action.response.kind === 'state' && action.response.state === 'skipped')
        ? continueInterview(resolved, now) : resolved
    }
    case 'continue':
      return action.itemId === item.id && answer?.state ? continueInterview(session, now) : session
    case 'move':
      return action.index >= 0 && action.index < session.items.length && action.index !== session.index
        && (session.config.mode === 'training' || action.index === session.index + 1)
        ? { ...recordTime(session, now), index: action.index, enteredAt: now } : session
    case 'text':
      return item.taskId || action.value.length > answerLimit || answer?.objective ? session : answerAt(session, item.id, { text: action.value, state: undefined })
    case 'source':
      return !item.taskId || action.value.length > maxSourceLength || answer?.submission ? session : answerAt(session, item.id, { source: action.value, state: undefined })
    case 'state':
      if (answer?.submission || answer?.objective || (action.state === 'answered' && (!answer?.text?.trim() || item.taskId))
        || (action.state === 'oral' && (!!item.expected || !!item.taskId))) return session
      return answerAt(session, item.id, { state: action.state,
        objective: action.state === 'answered' && item.expected ? gradeAnalysis(item.expected, answer?.text ?? '') ? 'pass' : 'fail' : undefined })
    case 'submit':
      return !item.taskId || answer?.submission || action.submission.source.length > maxSourceLength ? session
        : answerAt(session, item.id, { source: undefined, submission: action.submission, state: 'answered', objective: codingOutcome(action.submission) })
    default: return session
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
const text = (value: unknown, limit: number): value is string => typeof value === 'string' && value.length <= limit
const time = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const optional = (value: unknown, test: (item: unknown) => boolean) => value === undefined || test(value)
const token = (value: unknown): value is string => text(value, 200) && /^[a-z0-9:/-]+$/i.test(value)
const has = (values: object, key: unknown): key is string => typeof key === 'string' && Object.hasOwn(values, key)
const list = (value: unknown, limit: number, valid: (item: unknown) => boolean) => Array.isArray(value) && value.length <= limit && value.every(valid)
const message = (value: unknown) => text(value, 6000)

export function validConfig(value: unknown): value is InterviewConfig {
  return object(value) && text(value.title, 150) && Array.isArray(value.modules) && value.modules.length > 0
    && value.modules.length <= technologies.length && new Set(value.modules).size === value.modules.length
    && value.modules.every((id) => technologies.some((module) => module.id === id))
    && has(formats, value.format) && has(modes, value.mode) && has(levels, value.level) && durations.some((duration) => duration === value.duration)
    && time(value.questions) && value.questions <= maxQuestions && time(value.tasks) && value.tasks <= maxTasks
    && [value.weak, value.studied, value.shuffle, value.recent].every((item) => typeof item === 'boolean')
}

function validItem(value: unknown): value is InterviewItem {
  return object(value) && token(value.id) && object(value.ref) && token(value.ref.moduleId) && token(value.ref.lessonId)
    && token(value.moduleId) && text(value.topic, 500) && message(value.prompt) && message(value.explanation)
    && list(value.criteria, 24, message) && list(value.prerequisites, 24, message) && list(value.related, 40, token)
    && time(value.minutes) && value.minutes > 0 && value.minutes <= 60 && has(levels, value.level) && has(itemLabels, value.kind)
    && ['manual', 'automatic', 'combined'].includes(String(value.checking))
    && optional(value.taskId, token) && optional(value.code, message) && optional(value.starter, message) && optional(value.exclusion, message)
    && optional(value.mistakes, (items) => list(items, 10, message))
    && optional(value.expected, (item) => object(item) && ['value', 'runtime', 'compile'].includes(String(item.type)) && message(item.value))
}

function validError(value: unknown) {
  return object(value) && message(value.message) && ['syntax', 'runtime', 'timeout', 'environment', 'checker', 'platform'].includes(String(value.kind))
}

function validTypeReport(value: unknown) {
  const issue = (item: unknown) => object(item) && message(item.message) && (time(item.code) || text(item.code, 100))
    && optional(item.file, (file) => text(file, 100)) && optional(item.line, time) && optional(item.column, time)
  return object(value) && typeof value.passed === 'boolean' && list(value.diagnostics, 20, issue)
    && list(value.contracts, 24, (item) => object(item) && message(item.label) && typeof item.passed === 'boolean' && list(item.issues, 10, issue))
}

function validAnswer(value: unknown) {
  return object(value) && optional(value.text, (item) => text(item, answerLimit)) && optional(value.source, (item) => text(item, maxSourceLength))
    && optional(value.state, (item) => ['answered', 'oral', 'unknown', 'skipped'].includes(String(item)))
    && optional(value.objective, (item) => ['pass', 'fail', 'unavailable'].includes(String(item)))
    && optional(value.grade, (item) => time(item) && item <= 3) && optional(value.elapsed, time)
    && optional(value.submission, (item) => object(item) && text(item.source, maxSourceLength) && optional(item.error, validError)
      && optional(item.typescript, validTypeReport) && optional(item.tests, (tests) => list(tests, 64, (test) =>
        object(test) && typeof test.passed === 'boolean' && optional(test.actual, message) && optional(test.error, validError))))
}

export function validSession(value: unknown, owner: string): value is InterviewSession {
  if (!object(value) || value.version !== 1 || value.owner !== owner || !text(value.id, 36) || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value.id)
    || !validConfig(value.config) || !Array.isArray(value.items) || !value.items.length || value.items.length > maxQuestions + maxTasks
    || !value.items.every(validItem) || !object(value.answers) || !time(value.index) || value.index >= value.items.length
    || !time(value.startedAt) || !time(value.enteredAt) || !time(value.pausedMs) || !has(statuses, value.status)
    || !optional(value.pausedAt, time) || !optional(value.endedAt, time)
    || (value.status === 'active') === (value.endedAt !== undefined)) return false
  const ids = new Set(value.items.map(({ id }) => id))
  return ids.size === value.items.length && Object.entries(value.answers).every(([id, answer]) => ids.has(id) && validAnswer(answer))
    && JSON.stringify(value).length <= sessionLimit
}

export function boundedSubmission({ source, tests, error, typescript }: CodingSubmission): CodingSubmission {
  const limitError = (item: NonNullable<CodingSubmission['error']>) => ({ ...item, message: item.message.slice(0, 900) })
  const issue = <T extends { message: string }>(item: T) => ({ ...item, message: item.message.slice(0, 900) })
  return { source, error: error && limitError(error),
    tests: tests?.slice(0, 64).map(({ passed, skipped, actual, mutated, aliased, promiseMismatch, error }) => ({
      passed, skipped, actual: actual?.slice(0, 400), mutated, aliased, promiseMismatch, error: error && limitError(error),
    })),
    typescript: typescript && { ...typescript, diagnostics: typescript.diagnostics.slice(0, 12).map(issue),
      contracts: typescript.contracts.slice(0, 24).map((item) => ({ ...item, issues: item.issues.slice(0, 4).map(issue) })) },
  }
}
