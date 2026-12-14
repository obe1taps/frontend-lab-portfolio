import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useStore } from 'zustand'
import { findPracticeTask } from '@/entities/practice/catalog'
import { answerLimit, formats, modes, type InterviewSession } from '@/entities/interview/model'
import { answerStatus, summarizeInterview } from '@/entities/interview/evaluation'
import { boundedSubmission, interviewElapsed, remainingTime, timeLabel, type InterviewAction, type InterviewResponse } from '@/entities/interview/session'
import { useInterviewStore } from '@/features/interview/context'
import { InterviewSaveStatus } from '@/features/interview/scope'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { CodeBlock } from '@/shared/ui/code-block'
import { InlineCode } from '@/shared/ui/inline-code'
import { MissingPage } from '@/shared/ui/missing-page'
import { PageHeader } from '@/shared/ui/page-header'
import { ProgressMeter } from '@/shared/ui/progress-meter'
import { AnswerReview } from '@/widgets/interview/answer-review'

const Workspace = lazy(() => import('@/widgets/practice/workspace').then(({ TaskWorkspace }) => ({ default: TaskWorkspace })))

export function SyncConflict({ id, results }: { id: string; results?: boolean }) {
  const store = useInterviewStore()
  const navigate = useNavigate()
  const [copying, setCopying] = useState(false)
  function keepCopy() {
    const copy = store.copyConflict(id)
    if (!copy) return
    setCopying(true)
    void navigate(results ? paths.interviewResults(copy.id) : paths.interviewSession(copy.id), {
      replace: true, state: { interviewConflict: id, interviewCopy: copy.id, interviewConflictRevision: copy.previousRevision },
    })
  }
  return <section className="surface article-panel personal-study">
    <h2>Версии на устройствах различаются</h2>
    <p>Можно открыть облачную версию или сначала сохранить свою под отдельным номером сессии.</p>
    <InterviewSaveStatus id={id} />
    <div className="study-actions">
      <Button disabled={copying} onClick={keepCopy}>Сохранить мою версию отдельно</Button>
      <Button disabled={copying} variant="outline" onClick={() => store.useCloudVersion(id)}>Открыть облачную версию</Button>
    </div>
  </section>
}

export function InterviewSessionPage() {
  const { id = '' } = useParams()
  const store = useInterviewStore()
  const entry = useStore(store.state, (state) => state.entries[id])
  const status = useStore(store.state, (state) => state.status)
  if (!entry) return status === 'pending' ? <p role="status">Загружаем интервью…</p>
    : <MissingPage title="Собеседование недоступно" to={paths.interview} linkLabel="К собеседованиям" />
  if (entry.conflict) return <div className="page-stack interview-page"><PageHeader title={entry.session.config.title} /><SyncConflict id={id} /></div>
  if (entry.session.status !== 'active') return <Navigate replace to={paths.interviewResults(id)} />
  return <ActiveInterview key={id} session={entry.session} />
}

function InterviewClock({ session, onPause }: { session: InterviewSession; onPause: () => void }) {
  const store = useInterviewStore()
  const [now, setNow] = useState(Date.now)
  const { config, id, index } = session
  const item = session.items[index]!
  const answer = session.answers[item.id]
  const time = remainingTime(session, now)
  const paused = session.pausedAt !== undefined
  const displayClock = timeLabel(time ?? interviewElapsed(session, now), time !== undefined)
  const elapsed = (answer?.elapsed ?? 0) + (paused ? 0 : Math.max(0, now - session.enteredAt))

  useEffect(() => {
    const tick = () => {
      setNow(Date.now())
      store.change(id, { kind: 'expire' })
    }
    const timer = window.setInterval(tick, 500)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    tick()
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [store, id])

  return <div className="interview-clock">
    <div><span className="study-muted">{time === undefined ? 'Прошло' : 'Осталось'}</span><strong aria-label="Таймер собеседования" role="timer">{displayClock}</strong></div>
    <div><span className="study-muted">На этот вопрос</span><strong role="timer" aria-label="Время вопроса">{timeLabel(elapsed)}</strong></div>
    {config.mode === 'training' && <Button variant="outline" onClick={onPause}>{paused ? 'Продолжить' : 'Пауза'}</Button>}
  </div>
}

function ActiveInterview({ session }: { session: InterviewSession }) {
  const store = useInterviewStore()
  const [error, setError] = useState(false)
  const [finishError, setFinishError] = useState(false)
  const position = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const dialogCancel = useRef<HTMLButtonElement>(null)
  const { config, id, index } = session
  const item = session.items[index]!
  const answer = session.answers[item.id]
  const paused = session.pausedAt !== undefined
  const finalItem = index === session.items.length - 1
  const resolved = !!answer?.state
  const { answered, unknown, skipped, unanswered } = summarizeInterview(session)
  const task = findPracticeTask(item.taskId)
  const taskSnapshot = task && { ...(task.kind !== 'analysis' && item.starter ? { ...task, starter: item.starter } : task),
    description: item.prompt, criteria: item.criteria }
  const training = config.mode === 'training'

  function change(action: InterviewAction) {
    const saved = store.change(id, action)
    setError(!saved)
    if (saved && store.state.getState().entries[id]?.session.index !== index) position.current?.focus()
    return saved
  }

  function resolve(response: InterviewResponse, clickCount = 0) {
    return clickCount <= 1 && change({ kind: 'resolve', itemId: item.id, response })
  }

  function openFinishDialog() {
    dialog.current?.showModal()
    dialogCancel.current?.focus()
  }

  function finishEarly(interrupted = false) {
    const saved = store.change(id, { kind: 'finish', interrupted })
    setFinishError(!saved)
    if (saved) dialog.current?.close()
  }

  return <div className="page-stack interview-page interview-active" data-editor={!!task || undefined}>
    <header className="surface interview-header">
      <div className="interview-top">
        <Link className="text-link back-link" to={paths.interview}>К собеседованиям</Link>
        <Button variant="ghost" aria-haspopup="dialog" onClick={openFinishDialog}>Завершить досрочно</Button>
      </div>
      <div className="interview-header-main">
        <PageHeader title={config.title} description={`${modes[config.mode]} · ${formats[config.format]}`} />
        <InterviewClock session={session} onPause={() => { change({ kind: paused ? 'resume' : 'pause' }) }} />
      </div>
      <div className="interview-position">
        <h2 id="interview-position" ref={position} tabIndex={-1}>Задание {index + 1} из {session.items.length}</h2>
        <ProgressMeter label="Позиция в собеседовании" value={index + 1} max={session.items.length} compact />
      </div>
      <InterviewSaveStatus id={id} />
    </header>
    <dialog className="surface interview-finish-dialog" ref={dialog} aria-labelledby="interview-finish-heading"
      aria-describedby="interview-finish-counts" onClose={() => setFinishError(false)}>
      <h2 id="interview-finish-heading">Завершить собеседование досрочно?</h2>
      <p id="interview-finish-counts">Отвечено {answered} из {session.items.length} · Осталось {unanswered}
        {skipped > 0 && ` · Пропущено ${skipped}`}{unknown > 0 && ` · Не знаю ${unknown}`}</p>
      <div className="study-actions">
        <Button onClick={() => finishEarly()}>Завершить и посмотреть результаты</Button>
        <Button ref={dialogCancel} variant="outline" onClick={() => dialog.current?.close()}>Продолжить собеседование</Button>
      </div>
      <p className="study-muted">При прерывании ответы сохранятся, а в истории будет статус «Прервано».</p>
      <Button variant="ghost" onClick={() => finishEarly(true)}>Отметить как прерванное</Button>
      {finishError && <p className="auth-error" role="alert">Не удалось сохранить итог. Проверьте хранилище браузера и попробуйте ещё раз.</p>}
    </dialog>
    {error && <p className="auth-error" role="alert">Изменение не сохранено. Проверьте хранилище браузера или лимит размера и попробуйте ещё раз.</p>}
    {paused ? <p className="surface panel-loading" role="status">Пауза. Продолжите, чтобы вернуться к заданию.</p>
      : taskSnapshot && !resolved ? <div className="page-stack interview-task-panel">
        <p className="section-kicker">{item.topic}</p>
        <Suspense fallback={<p role="status">Загружаем рабочую область…</p>}>
          <Workspace key={item.id} task={taskSnapshot} interview={!training} session={{
            code: answer?.source, onEdit: (value) => change({ kind: 'source', value }),
            onSubmit: (submission) => resolve({ kind: 'submit', submission: boundedSubmission(submission) }),
          }} />
        </Suspense>
      </div>
      : <section key={item.id} className="surface article-panel personal-study interview-question">
        <p className="section-kicker">{item.topic}</p>
        <h2><InlineCode text={item.prompt} /></h2>
        {item.taskId && !task && !answer?.submission && <p>Профиль выполнения недоступен. Черновик останется в отчёте.</p>}
        {!item.taskId && item.code && <CodeBlock code={item.code} />}
        {item.expected && item.expected.type === 'value' && <p className="study-muted">Запишите значение. Для строки используйте двойные кавычки, например <code>"текст"</code>.</p>}
        {item.expected && item.expected.type !== 'value' && <p className="study-muted">{item.expected.type === 'compile' ? 'Укажите код диагностики TS.' : 'Укажите тип исключения.'}</p>}
        {!item.taskId && !resolved && <label className="personal-control">Ваш ответ<textarea maxLength={answerLimit} value={answer?.text ?? ''}
          onChange={(event) => change({ kind: 'text', value: event.target.value })} rows={5} /></label>}
        {resolved && answer?.text && <div className="interview-review-block">
          <h3>Ваш ответ</h3><p className="interview-answer-text">{answer.text}</p>
        </div>}
        {!item.taskId && !resolved && <div className="study-actions">
          <Button disabled={!answer?.text?.trim()} onClick={(event) => resolve({ kind: 'state', state: 'answered' }, event.detail)}>
            {training ? 'Сохранить ответ' : 'Сохранить и продолжить'}
          </Button>
          {!item.expected && <Button variant="outline" onClick={(event) => resolve({ kind: 'state', state: 'oral' }, event.detail)}>Ответил устно</Button>}
          <Button variant="ghost" onClick={(event) => resolve({ kind: 'state', state: 'unknown' }, event.detail)}>Не знаю</Button>
        </div>}
        {(answer?.state || training && answer?.text) && <p className="study-muted" role="status">{answerStatus(answer, training)}</p>}
        {training && resolved && answer?.state !== 'skipped' && <div className="interview-training-review">
          <AnswerReview item={item} answer={answer} inTraining />
        </div>}
      </section>}
    {!paused && <nav className="interview-controls study-actions" aria-label="Навигация по заданиям">
      {training && index > 0 && <Button variant="outline" onClick={() => change({ kind: 'move', index: index - 1 })}>Предыдущее задание</Button>}
      {!resolved && <Button variant="ghost" onClick={(event) => resolve({ kind: 'state', state: 'skipped' }, event.detail)}>Пропустить</Button>}
      {resolved && <Button onClick={(event) => { if (event.detail <= 1) change({ kind: 'continue', itemId: item.id }) }}>
        {finalItem ? 'Завершить интервью' : 'Продолжить'}
      </Button>}
    </nav>}
  </div>
}
