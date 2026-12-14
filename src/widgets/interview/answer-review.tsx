import type { ReactNode } from 'react'
import { getPlaygroundTask } from '@/entities/practice/playground-catalog'
import { readPlaygroundFiles } from '@/entities/practice/playground-files'
import { getTypeScriptTask } from '@/entities/practice/typescript-catalog'
import { findPracticeTask } from '@/entities/practice/catalog'
import type { InterviewAnswer, InterviewItem } from '@/entities/interview/model'
import { paths } from '@/shared/config/paths'
import { CodeBlock } from '@/shared/ui/code-block'
import { Link } from 'react-router'
import { FormatError } from '@/widgets/practice/check-results'
import { AnswerExplanation } from './answer-explanation'

function sourceFiles(item: InterviewItem, source: string): Array<[string, string]> {
  const typed = getTypeScriptTask(item.taskId ?? '')
  const starter = getPlaygroundTask(item.taskId ?? '')?.starter ?? typed?.starter
  if (!starter) return [['Решение', source]]
  return Object.entries(readPlaygroundFiles(source, starter, typed?.entryFile)).flatMap(([name, value]) => typeof value === 'string' ? [[name, value]] : [])
}

export function AnswerReview({ item, answer, inTraining = false, children }: {
  item: InterviewItem; answer?: InterviewAnswer; inTraining?: boolean; children?: ReactNode
}) {
  const submission = answer?.submission
  const source = submission?.source ?? answer?.source
  const task = findPracticeTask(item.taskId)
  return <div className="interview-answer-review">
    {!inTraining && answer?.text && <div className="interview-review-block">
      <h3>Ваш ответ</h3><p className="interview-answer-text">{answer.text}</p>
    </div>}
    {!inTraining && item.code && <CodeBlock code={item.code} />}
    {source !== undefined && <details><summary>{submission ? 'Отправленный код' : 'Сохранённый черновик кода'}</summary>
      {sourceFiles(item, source).map(([name, code]) => <CodeBlock key={name} code={code} label={name}
        language={name.endsWith('.html') ? 'xml' : name.endsWith('.css') ? 'css' : name.endsWith('.tsx') ? 'tsx' : name.endsWith('.ts') ? 'typescript' : undefined} />)}
    </details>}
    {submission?.error && <FormatError error={submission.error} />}
    {!!submission?.tests?.length && <details><summary>Проверки · {submission.tests.filter(({ passed }) => passed).length} из {submission.tests.length}</summary>
      <ol className="interview-test-list">{submission.tests.map((test, index) => <li key={index}>
        Проверка {index + 1} · {test.skipped ? 'Пропущена' : test.passed ? 'Пройдена' : 'Не пройдена'}
        {test.actual !== undefined && <> · результат <code>{test.actual}</code></>}
        {test.error && <FormatError error={test.error} />}
      </li>)}</ol>
    </details>}
    {submission?.typescript && <details><summary>Диагностика TypeScript</summary>
      <p>{submission.typescript.passed ? 'Проверка типов пройдена' : 'Есть ошибки типов'}</p>
      {[...submission.typescript.diagnostics, ...submission.typescript.contracts.flatMap(({ issues }) => issues)].map((issue, index) =>
        <p key={index}>{issue.file} {issue.line && `· строка ${issue.line}`} · {issue.message}</p>)}
    </details>}
    <AnswerExplanation item={item}>
      {task?.kind === 'analysis' ? task.solution && <CodeBlock {...task.solution} /> : task && <CodeBlock code={task.solution} />}
    </AnswerExplanation>
    {children}
    <div className="study-actions interview-review-links">
      <Link className="text-link" to={paths.lesson(item.ref.moduleId, item.ref.lessonId)}>Связанная теория</Link>
      {!inTraining && <>
        {(item.taskId || item.related[0]) && <Link className="text-link" to={paths.repeatTask(item.taskId ?? item.related[0]!)}>Решить связанную задачу</Link>}
        <Link className="text-link" to={`${paths.lesson(item.ref.moduleId, item.ref.lessonId)}#quiz`}>Повторить вопросы темы</Link>
      </>}
    </div>
  </div>
}
