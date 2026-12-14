import { searchText } from '@/shared/lib/search-text'
import { questionAudit, topicKey } from './catalog'
import type { CodingSubmission, InterviewAnswer, InterviewItem, InterviewSession } from './model'

function literal(value: string) {
  const token = value.trim()
  if (['undefined', 'NaN', 'Infinity', '-Infinity', '-0'].includes(token)) return token
  try {
    const parsed: unknown = JSON.parse(token)
    return JSON.stringify(parsed)
  } catch {
    return undefined
  }
}

export function gradeAnalysis(expected: NonNullable<InterviewItem['expected']>, answer: string) {
  if (expected.type === 'runtime') return answer.trim().toLowerCase() === expected.value.toLowerCase()
  if (expected.type === 'compile') return /^(?:TS)?\d+$/i.test(answer.trim())
    && answer.trim().replace(/^TS/i, '') === expected.value.replace(/^TS/i, '')
  const actual = literal(answer)
  return actual !== undefined && actual === literal(expected.value)
}

export function codingOutcome(submission: CodingSubmission): InterviewAnswer['objective'] {
  if (submission.error) return ['checker', 'platform', 'environment'].includes(submission.error.kind) ? 'unavailable' : 'fail'
  if (!submission.tests?.length) return submission.typescript && !submission.typescript.passed ? 'fail' : undefined
  if (submission.tests.some(({ error }) => error && ['checker', 'platform', 'environment'].includes(error.kind))) return 'unavailable'
  return submission.tests.every(({ passed, skipped }) => passed && !skipped) ? 'pass' : 'fail'
}

export function needsGrade(item: InterviewItem, answer: InterviewAnswer | undefined) {
  return item.checking !== 'automatic' && (answer?.state === 'answered' || answer?.state === 'oral'
    || (answer?.state === 'unknown' && answer.grade !== undefined))
}

export function answerStatus(answer?: InterviewAnswer, revealOutcome = false) {
  if (revealOutcome) {
    if (answer?.objective === 'pass') return 'Автопроверка пройдена'
    if (answer?.objective === 'fail') return 'Автопроверка выявила ошибку'
    if (answer?.objective === 'unavailable') return 'Среда не смогла завершить автопроверку'
  }
  if (answer?.state === 'oral') return 'Устный ответ без записи'
  if (answer?.state === 'unknown') return 'Отмечено «Не знаю»'
  if (answer?.state === 'skipped') return 'Пропущено'
  if (answer?.state === 'answered') return 'Ответ сохранён'
  return answer?.text || answer?.source ? 'Сохранён черновик' : 'Ответ отсутствует'
}

function normalizedFeedback(value: string) {
  return searchText(value.normalize('NFKC')).replace(/[`«»“”]/g, '')
    .replace(/[.,;:!?…]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim()
}

export function answerFeedback(item: InterviewItem) {
  // Saved interviews may contain generated criteria and lesson-wide mistakes from an older catalog.
  const question = item.kind === 'theory' ? questionAudit.find(({ id, prompt }) => id === item.id && prompt === item.prompt) : undefined
  const explanation = ` ${normalizedFeedback(item.explanation)} `
  const seen = new Set<string>()
  const criteria = (question?.criteria ?? item.criteria).filter((criterion) => {
    const text = normalizedFeedback(criterion)
    if (!text || seen.has(text) || explanation.includes(` ${text} `)) return false
    seen.add(text)
    return true
  })
  return { criteria, mistakes: question?.mistakes ?? [] }
}

export function summarizeInterview(session: InterviewSession, items = session.items) {
  const totals = { answered: 0, skipped: 0, unknown: 0, unanswered: 0, pass: 0, fail: 0, unavailable: 0, pending: 0, self: [0, 0, 0, 0] }
  for (const item of items) {
    const answer = session.answers[item.id]
    if (answer?.state === 'skipped') totals.skipped++
    else if (answer?.state === 'unknown') totals.unknown++
    else if (answer?.state) totals.answered++
    else totals.unanswered++
    if (answer?.objective) totals[answer.objective]++
    if (needsGrade(item, answer)) {
      if (answer?.grade !== undefined) totals.self[answer.grade] = (totals.self[answer.grade] ?? 0) + 1
      else totals.pending++
    }
  }
  return totals
}

export function interviewRecommendations(session: InterviewSession) {
  const result = new Map<string, { item: InterviewItem; reasons: Set<string> }>()
  for (const item of session.items) {
    const answer = session.answers[item.id]
    const reasons = [
      answer?.objective === 'fail' && 'Ошибка автоматической проверки',
      answer?.grade !== undefined && answer.grade < 2 && 'Самооценка',
      answer?.state === 'unknown' && 'Отмечено «Не знаю»',
      answer?.state === 'skipped' && 'Пропущено',
      (!answer?.state || answer.objective === 'unavailable') && 'Недостаточно данных',
    ].filter((reason): reason is string => !!reason)
    if (!reasons.length) continue
    const key = topicKey(item.ref)
    const existing = result.get(key) ?? { item, reasons: new Set<string>() }
    reasons.forEach((reason) => existing.reasons.add(reason))
    result.set(key, existing)
  }
  return [...result.values()]
}
