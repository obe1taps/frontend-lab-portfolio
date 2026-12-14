import { CircleCheck, CircleX } from 'lucide-react'
import { errorHint, errorLabel, inputsText } from '@/entities/practice/feedback'
import { formatExpected, type TaskCase } from '@/entities/practice/model'
import type { PracticeCaseResult } from '@/entities/practice/progress'
import type { ExecutionError } from '@/shared/lib/code-execution/protocol'
import { PracticeNextLink } from './task-navigation'

export function FormatError({ error }: { error: ExecutionError }) {
  return <div className="practice-error-detail">
    <p className="auth-error"><strong>{errorLabel(error)}</strong> · <code>{error.message}</code></p>
    <p>{errorHint(error)}</p>
  </div>
}

export function CaseResults({ cases, results, next, archived = false, saved = false, manualRequired = false, runtime = false }: {
  cases: readonly TaskCase[]
  results: readonly PracticeCaseResult[]
  next?: { to: string; label: string; title?: string }
  archived?: boolean
  saved?: boolean
  manualRequired?: boolean
  runtime?: boolean
}) {
  if (!results.length) return null
  const passed = results.filter((result) => result.passed).length
  const firstFailure = results.findIndex((result) => !result.passed)
  const solved = firstFailure < 0 && (archived || saved || results.length === cases.length)
  const Icon = solved ? CircleCheck : CircleX
  return <section className="practice-test-results" aria-label={archived ? 'Результаты попытки' : runtime ? 'Проверка выполнения' : 'Результаты тестов'}>
    <h3>{runtime ? 'Проверка выполнения' : 'Результаты тестов'}</h3>
    <div className="practice-check-banner" data-outcome={solved ? 'success' : 'error'}>
      <Icon size={22} aria-hidden="true" />
      <div>
        <strong>{solved ? manualRequired ? 'Автоматические тесты пройдены' : 'Все обязательные тесты пройдены'
          : firstFailure >= 0 ? 'Есть непройденные тесты' : 'Проверка выполнена не полностью'}</strong>
        <p>Пройдено {passed} из {results.length} · не пройдено {results.length - passed}</p>
        {(archived || saved) && results.length !== cases.length && <p>Набор проверок изменился после этой попытки.</p>}
      </div>
      {solved && next && <PracticeNextLink next={next} variant="default" />}
    </div>
    <ol>{results.map((result, index) => {
      const fixture = cases[index]
      const StatusIcon = result.passed ? CircleCheck : CircleX
      return <li key={index}>
        <details open={index === firstFailure || undefined}>
          <summary>
            <span className="practice-case-heading"><StatusIcon size={17} aria-hidden="true" data-outcome={result.passed ? 'success' : 'error'} />
              {fixture?.label ?? `Тест ${index + 1}`} · <strong data-outcome={result.passed ? 'success' : 'error'}>{result.passed ? 'пройден' : 'не пройден'}</strong>
            </span>
          </summary>
          <dl className="case-values">
            {fixture && <><dt>{fixture.label ? 'Условия' : 'Вход'}</dt><dd><code>{inputsText(fixture)}</code></dd>
              <dt>Ожидалось</dt><dd><code>{formatExpected(fixture)}</code></dd></>}
            <dt>Получено</dt><dd><code>{result.actual ?? 'Результата нет'}</code></dd>
          </dl>
          {result.mutated && <p className="auth-error">Исходные данные изменились.</p>}
          {result.aliased && <p className="auth-error">Нужен отдельный массив или объект. Результат ссылается на входные данные.</p>}
          {result.promiseMismatch && <p className="auth-error">Условие требует промис. Получено обычное значение.</p>}
          {result.error && <FormatError error={result.error} />}
        </details>
      </li>
    })}</ol>
  </section>
}
