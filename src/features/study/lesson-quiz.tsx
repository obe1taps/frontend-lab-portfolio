import { Check, ClipboardList, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { LessonRef, QuizQuestion } from '@/entities/curriculum/model'
import { validAnswer, type QuizAnswers } from '@/entities/curriculum/quiz'
import { lessonKey, useProgress, type QuizAttempt } from '@/entities/learning-progress/model'
import { formatStudyDate } from '@/entities/learning-progress/selectors'
import { Button } from '@/shared/ui/button'
import { CodeBlock } from '@/shared/ui/code-block'
import { InlineCode } from '@/shared/ui/inline-code'
import { QuestionExplanation, QuestionOptions } from './question-options'

export function LessonQuiz({ lesson, questions }: { lesson: LessonRef; questions: readonly QuizQuestion[] }) {
  const [mode, setMode] = useState<'idle' | 'active' | 'result'>('idle')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [result, setResult] = useState<QuizAttempt>()
  const heading = useRef<HTMLHeadingElement>(null)
  const history = useProgress(({ record }) => record.attempts[lessonKey(lesson)])
  const submit = useProgress(({ submitQuiz }) => submitQuiz)
  const latest = history?.at(-1)
  const question = questions[index]
  if (!question) return null
  const selected = answers[question.id] ?? []

  function start() {
    setIndex(0)
    setAnswers({})
    setResult(undefined)
    setMode('active')
    heading.current?.focus()
  }

  function choose(choice: number) {
    if (!question) return
    const next = question.kind === 'multiple'
      ? selected.includes(choice) ? selected.filter((value) => value !== choice) : [...selected, choice]
      : [choice]
    setAnswers({ ...answers, [question.id]: next })
  }

  return (
    <section className="lesson-section" id="quiz" aria-labelledby="quiz-heading">
      <h2 id="quiz-heading" ref={heading} tabIndex={-1}>Самопроверка</h2>
      {mode === 'idle' && <div className="surface study-quiz">
        <p>Вопросов: {questions.length}. После проверки вы увидите результат и объяснения.</p>
        {latest && <p className="study-muted">Последняя попытка · {latest.score} из {latest.total} · {formatStudyDate(latest.submittedAt)}</p>}
        <Button onClick={start}><ClipboardList size={17} aria-hidden="true" />{latest ? 'Пройти тест ещё раз' : 'Начать тест'}</Button>
      </div>}
      {mode === 'active' && <form className="surface study-quiz" onSubmit={(event) => {
        event.preventDefault()
        if (!validAnswer(question, selected)) return
        if (index + 1 < questions.length) setIndex(index + 1)
        else {
          const attempt = submit(lesson, answers)
          if (!attempt) return
          setResult(attempt)
          setMode('result')
        }
        heading.current?.focus()
      }}>
        <p className="study-muted">Вопрос {index + 1} из {questions.length}</p>
        <QuestionOptions key={question.id} question={question} selected={selected} onChoose={choose} />
        <div className="study-actions">
          {index > 0 && <Button variant="outline" onClick={() => { setIndex(index - 1); heading.current?.focus() }}>Назад</Button>}
          <Button type="submit" disabled={!validAnswer(question, selected)}>{index + 1 === questions.length ? 'Проверить ответы' : 'Следующий вопрос'}</Button>
        </div>
      </form>}
      {mode === 'result' && result && <div className="surface study-quiz">
        <h3 aria-live="polite">Результат: {result.score} из {result.total}</h3>
        <p className="study-muted">Разверните любой ответ, чтобы прочитать объяснение.</p>
        <div className="quiz-feedback">
          {questions.map((item, position) => {
            const correct = !result.incorrectQuestionIds.includes(item.id)
            const Icon = correct ? Check : X
            return (
              <details key={item.id} open={!correct}>
                <summary><Icon size={17} className={correct ? 'correct-icon' : 'incorrect-icon'} aria-hidden="true" />
                  <span>{position + 1}. <InlineCode text={item.prompt} /></span><span className="sr-only">{correct ? 'Верно' : 'Ошибка'}</span>
                </summary>
                {item.kind === 'output' && <CodeBlock code={item.code} />}
                <QuestionExplanation question={item} selected={result.answers[item.id] ?? []} correct={correct} />
              </details>
            )
          })}
        </div>
        <Button variant="outline" onClick={start}>Пройти тест ещё раз</Button>
      </div>}
    </section>
  )
}
