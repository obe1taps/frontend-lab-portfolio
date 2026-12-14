import type { ReactNode } from 'react'
import { answerFeedback } from '@/entities/interview/evaluation'
import type { InterviewItem } from '@/entities/interview/model'
import { InlineCode } from '@/shared/ui/inline-code'

export function AnswerExplanation({ item, children }: { item: InterviewItem; children?: ReactNode }) {
  const { criteria, mistakes } = answerFeedback(item)
  return <>
    <div className="interview-review-block">
      <h3>Эталонное объяснение</h3>
      {item.expected && <p>Ожидается <code>{item.expected.value}</code></p>}
      <p><InlineCode text={item.explanation} /></p>
      {children}
    </div>
    {criteria.length > 0 && <div className="interview-review-block">
      <h3>Критерии оценки</h3>
      <ul>{criteria.map((criterion) => <li key={criterion}><InlineCode text={criterion} /></li>)}</ul>
    </div>}
    {mistakes.length > 0 && <div className="interview-review-block">
      <h3>Типичные ошибки</h3>
      <ul>{mistakes.map((line) => <li key={line}><InlineCode text={line} /></li>)}</ul>
    </div>}
  </>
}
