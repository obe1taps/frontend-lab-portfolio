import { CircleCheck, CircleX } from 'lucide-react'
import type { TypeScriptIssue, TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'
import type { TaskCase } from '@/entities/practice/model'
import type { PracticeCaseResult } from '@/entities/practice/progress'
import { CaseResults } from './check-results'
import { PracticeNextLink } from './task-navigation'

const explanations: Readonly<Record<string, string>> = {
  2304: 'Проверьте имя, объявление и его область видимости.',
  2307: 'Проверьте путь и список импортов, доступных в рабочей области.',
  2322: 'Тип значения несовместим с типом назначения.',
  2339: 'У текущего типа нет этого свойства. Проверьте форму значения или сузьте тип.',
  2344: 'Тип не удовлетворяет ограничению. Для контракта проверьте точный тип результата.',
  2345: 'Аргумент вызова не соответствует типу параметра.',
  2366: 'Проверьте, что функция возвращает значение во всех нужных ветках.',
  2554: 'Количество аргументов не соответствует сигнатуре функции.',
  2578: 'Проверка ожидала отказ компилятора. Сигнатура или тип допускает неверное использование.',
  7006: 'Компилятор не смог вывести тип параметра. Задайте подходящий тип.',
  7031: 'Задайте тип для деструктурируемого параметра.',
  18046: 'Сначала сузьте unknown через проверку типа или формы.',
  FL1001: 'Уберите директиву подавления диагностики из решения.',
  FL1002: 'Для этой задачи выберите более точный тип, чем any.',
  FL1003: 'Условие требует получить нужный тип проверкой, без утверждения типа.',
  FL1004: 'Этот импорт нельзя выполнить. Сверьте поддерживаемые файлы и пакеты в условии.',
}

function Issues({ issues }: { issues: readonly TypeScriptIssue[] }) {
  return <ul className="practice-typescript-issues">{issues.map(({ code, message, file, line, column }, index) => {
    const label = typeof code === 'number' ? `TS${code}` : code
    return <li key={`${label}-${index}`}>
      <strong>{label}</strong>{file && <span> · {file}{line && `:${line}:${column}`}</span>}
      <p>{explanations[code] ?? (typeof code === 'number' && code >= 1000 && code < 2000
        ? 'Проверьте синтаксис объявления и ближайшие разделители.'
        : 'Сверьте указанный тип или выражение с требованиями задания.')}</p>
      <code>{message}</code>
    </li>
  })}</ul>
}

export function TypeScriptResults({ report, runtimeCases, runtimeResults, next, archived = false, manualRequired = false }: {
  report: TypeScriptReport
  runtimeCases: readonly TaskCase[]
  runtimeResults: readonly PracticeCaseResult[]
  next?: { to: string; label: string; title?: string }
  archived?: boolean
  manualRequired?: boolean
}) {
  const Icon = report.passed ? CircleCheck : CircleX
  const displayedErrors = report.diagnostics.length + report.contracts.reduce((sum, item) => sum + item.issues.length, 0)
  const errors = report.errorCount ?? displayedErrors
  const executed = runtimeResults.filter((result) => !result.skipped)
  const solvedByTypes = runtimeCases.length === 0 && report.passed
  return <>
    <section className="practice-typescript-results" aria-label={archived ? 'Диагностика сохранённой попытки' : 'Диагностика TypeScript'}>
      <h3>Проверка типов</h3>
      <div className="practice-check-banner" data-outcome={report.passed ? 'success' : 'error'}>
        <Icon size={22} aria-hidden="true" />
        <div><strong>{report.passed ? 'Проверка типов пройдена' : 'Проверка типов не пройдена'}</strong>
          <p>Ошибок · {errors}{displayedErrors < errors && ` · показано ${displayedErrors}`}</p></div>
        {solvedByTypes && next && <PracticeNextLink next={next} variant="default" />}
      </div>
      {!!report.diagnostics.length && <Issues issues={report.diagnostics} />}
      {!!report.contracts.length && <ul className="practice-typescript-contracts">
        {report.contracts.map((item) => <li key={item.label}>
          <strong>{item.label}</strong> · {item.passed ? 'пройден' : 'не пройден'}
          {!!item.issues.length && <Issues issues={item.issues} />}
        </li>)}
      </ul>}
    </section>
    {!!runtimeCases.length && (executed.length
      ? <CaseResults cases={runtimeCases} results={executed} next={report.passed ? next : undefined} archived={archived} manualRequired={manualRequired} runtime />
      : <section aria-label="Проверка выполнения"><h3>Проверка выполнения</h3>
        <p className="study-muted">{report.passed ? 'Тесты выполнения ещё не запускались.' : 'Выполнение остановлено до исправления типов.'}</p></section>)}
  </>
}
