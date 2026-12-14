import type { QuizQuestion } from './model'

export type QuizAnswers = Readonly<Partial<Record<string, readonly number[]>>>

export interface QuizResult {
  score: number
  total: number
  incorrectQuestionIds: readonly string[]
}

export function correctOptions(question: QuizQuestion): readonly number[] {
  return question.kind === 'multiple' ? question.correct : [question.correct]
}

export function validAnswer(question: QuizQuestion, answer: readonly number[] | undefined): answer is readonly number[] {
  return !!answer?.length
    && (question.kind === 'multiple' || answer.length === 1)
    && new Set(answer).size === answer.length
    && answer.every((choice) => Number.isInteger(choice) && choice >= 0 && choice < question.options.length)
}

export function gradeQuiz(questions: readonly QuizQuestion[], answers: QuizAnswers): QuizResult | undefined {
  if (!questions.length || !questions.every((question) => validAnswer(question, answers[question.id]))) return

  const incorrectQuestionIds = questions.filter((question) => {
    const selected = answers[question.id] ?? []
    const correct = correctOptions(question)
    return selected.length !== correct.length || !correct.every((choice) => selected.includes(choice))
  }).map((question) => question.id)

  return { score: questions.length - incorrectQuestionIds.length, total: questions.length, incorrectQuestionIds }
}
