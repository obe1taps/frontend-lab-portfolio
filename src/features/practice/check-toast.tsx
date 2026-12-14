import { toast } from 'sonner'
import { errorLabel } from '@/entities/practice/feedback'
import { formatExpected, type TaskCase } from '@/entities/practice/model'
import type { PracticeCaseResult, PracticeProgress } from '@/entities/practice/progress'
import type { ExecutionError } from '@/shared/lib/code-execution/protocol'
import { SavedNotice } from './check-save-notice'

export const practiceToasterId = 'practice-checks'

function short(text: string) {
  return text.length > 140 ? `${text.slice(0, 139)}…` : text
}

export function notifyPracticeError(id: string, error: ExecutionError) {
  toast.error('Решение не прошло проверку', {
    id, toasterId: practiceToasterId, duration: 7_500,
    description: <div className="practice-toast-detail">
      <p>Результатов тестов нет.</p>
      <p><strong>{errorLabel(error)}</strong> · {short(error.message)}</p>
    </div>,
  })
}

export function notifyPracticeResult({ id, cases, results, controller, taskId, attemptId, code, manualRequired, successTitle }: {
  id: string
  cases: readonly TaskCase[]
  results: readonly PracticeCaseResult[]
  controller: PracticeProgress
  taskId: string
  attemptId: string | undefined
  code: string
  manualRequired?: boolean
  successTitle?: string
}) {
  if (!results.length || results.length !== cases.length) {
    notifyPracticeError(id, { kind: 'environment', message: 'Среда вернула неполный набор результатов.' })
    return
  }
  const failed = results.findIndex((result) => !result.passed)
  if (failed < 0) {
    toast.success(successTitle ?? (manualRequired ? 'Автоматические тесты пройдены' : 'Задача решена!'), {
      id, toasterId: practiceToasterId, duration: 4_500,
      description: <div className="practice-toast-detail">
        <p>Пройдено {results.length} из {cases.length} тестов.</p>
        {manualRequired && <p>Осталась ручная проверка.</p>}
        {attemptId && <SavedNotice controller={controller} taskId={taskId} attemptId={attemptId} code={code} />}
      </div>,
    })
    return
  }

  const passed = results.filter((result) => result.passed).length
  const result = results[failed]!
  const fixture = cases[failed]
  const errorIndex = results.findIndex((item) => item.error)
  const error = results[errorIndex]?.error
  toast.error('Решение не прошло проверку', {
    id, toasterId: practiceToasterId, duration: 7_500,
    description: <div className="practice-toast-detail">
      <p>Пройдено {passed} из {results.length} · не пройдено {results.length - passed}</p>
      <p><strong>Первый непройденный тест · {fixture?.label ?? failed + 1}</strong></p>
      {fixture && <p>Ожидалось <code>{short(formatExpected(fixture))}</code></p>}
      {result.actual !== undefined && <p>Получено <code>{short(result.actual)}</code></p>}
      {result.mutated && <p>Исходные данные изменились.</p>}
      {result.aliased && <p>Нужен отдельный массив или объект.</p>}
      {result.promiseMismatch && <p>Ожидается промис.</p>}
      {error && <p>{errorIndex !== failed && `Тест ${errorIndex + 1} · `}<strong>{errorLabel(error)}</strong> · {short(error.message)}</p>}
    </div>,
  })
}

export function dismissPracticeCheck(id: string) {
  toast.dismiss(id)
}
