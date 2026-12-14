import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { QuizQuestion } from '@/entities/curriculum/model'
import { gradeQuiz, validAnswer } from '@/entities/curriculum/quiz'
import { progressId } from '@/entities/learning-progress/model'
import { activityCatalog, dueReviews } from '@/entities/learning-progress/personal-study'
import { formatCalendarDay } from '@/entities/learning-progress/review-calendar'
import type { StudyEntryOf } from '@/entities/learning-progress/study-state'
import type { PersonalStudyView } from '@/features/study/personal-data'
import { QuestionExplanation, QuestionOptions } from '@/features/study/question-options'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'

function QuestionStep({ question, onSubmit, onSkip }: { question: QuizQuestion; onSubmit: (choices: readonly number[]) => void; onSkip: () => void }) {
  const [selected, setSelected] = useState<readonly number[]>([])
  return <form className="study-quiz" onSubmit={(event) => {
    event.preventDefault()
    if (validAnswer(question, selected)) onSubmit(selected)
  }}>
    <QuestionOptions question={question} selected={selected} onChoose={(choice) => setSelected((previous) =>
      question.kind !== 'multiple' ? [choice] : previous.includes(choice) ? previous.filter((item) => item !== choice) : [...previous, choice])} />
    <div className="study-actions">
      <Button type="submit" disabled={!validAnswer(question, selected)}>Проверить ответ</Button>
      <Button variant="outline" onClick={onSkip}>Пропустить вопрос</Button>
    </div>
  </form>
}

export function ReviewSession({ model }: { model: PersonalStudyView }) {
  const { data, record, save, settings, today, sessions, activeSession } = model
  const [search, setSearch] = useSearchParams()
  const focus = useRef<HTMLHeadingElement>(null)
  const selectedQuestion = activityCatalog.get(search.get('question') ?? '')
  const sessionId = search.get('session')
  const session = sessions.find(({ entry }) => entry.id === sessionId)?.entry
  const queue = dueReviews(data, settings, today)
  const questions = selectedQuestion?.kind === 'question' ? [selectedQuestion.id]
    : queue.filter(({ activity }) => activity.kind === 'question').slice(0, settings.maxQuestions).map(({ activity }) => activity.id)
  const currentId = session?.questions[session.index]
  const activity = currentId && activityCatalog.get(currentId)
  const answer = session && currentId ? record.study?.[`answer:${session.id}:${currentId}`]?.entry : undefined
  const results = session ? session.questions.flatMap((id) => {
    const entry = record.study?.[`answer:${session.id}:${id}`]?.entry
    return entry?.kind === 'answer' ? [entry] : []
  }) : []

  function start() {
    const id = progressId()
    save({ kind: 'session', id, questions, index: 0 })
    setSearch({ session: id }, { replace: true })
    focus.current?.focus()
  }

  function update(next: StudyEntryOf<'session'>) {
    save(next)
    if (!sessionId) setSearch({ session: next.id }, { replace: true })
    focus.current?.focus()
  }

  function next(item: StudyEntryOf<'session'>) {
    const index = item.index + 1
    update({ ...item, index, finished: index >= item.questions.length })
  }

  const finished = session && (session.finished || !activity)
  const wrong = results.filter(({ outcome }) => outcome === 'wrong')
  const correct = results.filter(({ outcome }) => outcome === 'correct')
  const recommendations = queue.filter(({ activity: item }) => item.kind === 'practice' || item.kind === 'question').slice(0, 3)
  return <section className="surface article-panel personal-study" id="review-session" aria-labelledby="review-session-heading">
    <h2 ref={focus} tabIndex={-1} id="review-session-heading">Сессия повторения</h2>
    {!session && <>
      {activeSession && <p>Остановились на вопросе {activeSession.index + 1} из {activeSession.questions.length}.</p>}
      {selectedQuestion?.kind === 'question' && <p>{selectedQuestion.title}</p>}
      {!activeSession && !selectedQuestion && <p>{questions.length ? `Подобрано вопросов: ${questions.length}.` : 'Пока нет вопросов к повторению.'}</p>}
      <div className="study-actions">
        {activeSession && <Button onClick={() => { setSearch({ session: activeSession.id }, { replace: true }); focus.current?.focus() }}>Продолжить повторение</Button>}
        {questions.length > 0 && (!activeSession || selectedQuestion) && <Button onClick={start} variant={activeSession ? 'outline' : 'default'}>
          {activeSession ? 'Повторить выбранный вопрос' : 'Начать повторение'}
        </Button>}
        {!activeSession && !questions.length && <Link className="text-link" to={paths.quiz}>К самопроверке</Link>}
      </div>
    </>}
    {session && !finished && activity && activity.kind === 'question' && <>
      <p className="study-muted">Вопрос {session.index + 1} из {session.questions.length} · {activity.theme}</p>
      <progress className="personal-meter" value={results.length} max={session.questions.length} aria-label="Прогресс сессии" />
      {answer?.kind === 'answer' && answer.outcome !== 'skip' ? <div className="study-quiz" aria-live="polite">
        <h3>{answer.outcome === 'correct' ? 'Ответ верный' : 'Ответ с ошибкой'}</h3>
        <QuestionExplanation question={activity.question} selected={answer.choices} correct={answer.outcome === 'correct'} />
        <Button onClick={() => next(session)}>{session.index + 1 === session.questions.length ? 'Показать итог' : 'Следующий вопрос'}</Button>
      </div> : <QuestionStep key={activity.id} question={activity.question} onSubmit={(choices) => {
        const result = gradeQuiz([activity.question], { [activity.question.id]: choices })
        if (result) save({ kind: 'answer', session: session.id, question: activity.id, choices, outcome: result.score ? 'correct' : 'wrong' })
      }} onSkip={() => {
        save({ kind: 'answer', session: session.id, question: activity.id, choices: [], outcome: 'skip' })
        next(session)
      }} />}
      <Button variant="ghost" onClick={() => update({ ...session, finished: true })}>Завершить досрочно</Button>
    </>}
    {finished && <>
      <h3>Итог сессии</h3>
      <p>Отвечено {correct.length + wrong.length} из {session.questions.length} · верных {correct.length} · ошибок {wrong.length} · пропущено {results.length - correct.length - wrong.length}.</p>
      {wrong.length > 0 && <p>Темы для дополнительной практики · {[...new Set(wrong.map(({ question }) => activityCatalog.get(question)?.theme).filter(Boolean))].join(', ')}</p>}
      {results.length > 0 && <ul className="personal-list">{results.flatMap(({ question, outcome }) => {
        const item = data.byId.get(question)
        return item && outcome !== 'skip' ? [<li key={question}>{item.activity.title} · повторение {formatCalendarDay(item.schedule.due)}</li>] : []
      })}</ul>}
      {recommendations.length > 0 && <><h3>Обновлённые рекомендации</h3><ul>{recommendations.map(({ activity: item }) => <li key={item.id}>
        <Link className="text-link" to={item.kind === 'practice' ? paths.repeatTask(item.task.id) : paths.reviewQuestion(item.id)}>{item.title}</Link>
      </li>)}</ul></>}
      {activeSession ? <Button asChild><Link to={paths.reviewSession(activeSession.id)}>Продолжить повторение</Link></Button>
        : questions.length > 0 && <Button variant="outline" onClick={start}>Начать новое повторение</Button>}
    </>}
  </section>
}
