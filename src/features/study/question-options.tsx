import { useId } from 'react'
import type { QuizQuestion } from '@/entities/curriculum/model'
import { correctOptions } from '@/entities/curriculum/quiz'
import { CodeBlock } from '@/shared/ui/code-block'
import { InlineCode } from '@/shared/ui/inline-code'

export function QuestionOptions({ question, selected, onChoose }: {
  question: QuizQuestion; selected: readonly number[]; onChoose: (choice: number) => void
}) {
  const name = useId()
  return <fieldset>
    <legend><InlineCode text={question.prompt} /></legend>
    {question.kind === 'output' && <CodeBlock code={question.code} />}
    <p className="study-muted">{question.kind === 'multiple' ? 'Выберите все подходящие варианты.' : 'Выберите один вариант.'}</p>
    <div className="quiz-options">
      {question.options.map((option, choice) => <label key={option} className="quiz-option">
        <input type={question.kind === 'multiple' ? 'checkbox' : 'radio'} name={name} checked={selected.includes(choice)} onChange={() => onChoose(choice)} />
        <span>{option}</span>
      </label>)}
    </div>
  </fieldset>
}

export function QuestionExplanation({ question, selected, correct }: {
  question: QuizQuestion; selected: readonly number[]; correct: boolean
}) {
  const list = (choices: readonly number[]) => choices.map((choice) => question.options[choice]).join(', ')
  return <>
    {!correct && <p><strong>Ваш ответ:</strong> {list(selected)}</p>}
    <p><strong>Правильный ответ:</strong> {list(correctOptions(question))}</p>
    <p><InlineCode text={question.explanation} /></p>
  </>
}
