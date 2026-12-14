import { formats, grades, levels, modes, type InterviewItem, type InterviewSession } from './model'

const instruction = 'Проанализируй мои ответы как технический интервьюер. Объясни, какие знания необходимо улучшить, и помоги разобраться в ошибках. Не выдавай предположения за подтверждённую оценку моего профессионального уровня. Не показывай готовые решения практических заданий, пока я сам не попрошу.'

export function interviewPrompt(session: InterviewSession, items: readonly InterviewItem[] = session.items) {
  const { config } = session
  return [instruction, '', config.title, `${formats[config.format]} · ${levels[config.level]} · ${modes[config.mode]}`,
    ...items.flatMap((item) => {
      const answer = session.answers[item.id]
      const submission = answer?.submission
      return ['', item.prompt, item.code ?? '', `Ответ: ${answer?.text ?? (answer?.state === 'oral' ? 'устный, без записи'
        : answer?.state === 'unknown' ? 'не знаю' : answer?.state === 'skipped' ? 'пропущен' : 'без записи')}`,
      ...(submission?.source || answer?.source ? [submission ? 'Отправленный код:' : 'Черновик:', submission?.source ?? answer?.source ?? ''] : []),
      ...(answer?.objective ? [`Автопроверка: ${answer.objective === 'pass' ? 'пройдена' : answer.objective === 'fail' ? 'обнаружена ошибка' : 'недоступна'}.`] : []),
      ...(submission?.error ? [submission.error.message] : []),
      ...(submission?.tests ?? []).flatMap((test, index) => [`Тест ${index + 1}: ${test.skipped ? 'пропущен' : test.passed ? 'пройден' : 'не пройден'}.`,
        ...(test.error ? [test.error.message] : [])]),
      ...(submission?.typescript?.diagnostics.map(({ message }) => message) ?? []),
      ...(answer?.grade !== undefined ? [`Моя самооценка: ${grades[answer.grade]}.`] : [])]
    }),
  ].join('\n')
}
