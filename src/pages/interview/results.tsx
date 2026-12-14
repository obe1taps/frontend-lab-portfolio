import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useStore } from 'zustand'
import { findModule } from '@/entities/curriculum/catalog'
import { topicKey } from '@/entities/interview/catalog'
import { answerStatus, interviewRecommendations, needsGrade, summarizeInterview } from '@/entities/interview/evaluation'
import { formats, grades, statuses, type Grade, type InterviewItem, type InterviewSession } from '@/entities/interview/model'
import { interviewPrompt } from '@/entities/interview/prompt'
import { interviewElapsed, timeLabel } from '@/entities/interview/session'
import { addInterviewRecommendation } from '@/features/interview/recommendations'
import { useInterviewStore } from '@/features/interview/context'
import { InterviewSaveStatus } from '@/features/interview/scope'
import { usePersonalStudy } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { InlineCode } from '@/shared/ui/inline-code'
import { MissingPage } from '@/shared/ui/missing-page'
import { PageHeader } from '@/shared/ui/page-header'
import { AnswerReview } from '@/widgets/interview/answer-review'
import { SyncConflict } from './session'

export function InterviewResultsPage() {
  const { id = '' } = useParams()
  const store = useInterviewStore()
  const entry = useStore(store.state, (state) => state.entries[id])
  const status = useStore(store.state, (state) => state.status)
  if (!entry) return status === 'pending' ? <p role="status">Загружаем результаты…</p>
    : <MissingPage title="Результаты недоступны" to={paths.interview} linkLabel="К собеседованиям" />
  if (entry.conflict) return <div className="page-stack interview-page"><PageHeader title="Разбор собеседования" /><SyncConflict id={id} results /></div>
  if (entry.session.status === 'active') return <Navigate replace to={paths.interviewSession(id)} />
  return <Results session={entry.session} />
}

function Results({ session }: { session: InterviewSession }) {
  const store = useInterviewStore()
  const study = usePersonalStudy()
  const [message, setMessage] = useState('')
  const [added, setAdded] = useState<Record<string, string>>({})
  const stats = summarizeInterview(session)
  const recommendations = interviewRecommendations(session)
  const checked = stats.pass + stats.fail
  async function copy(items?: InterviewItem[]) {
    try {
      await navigator.clipboard.writeText(interviewPrompt(session, items))
      setMessage('Запрос скопирован.')
    } catch { setMessage('Проверьте доступ браузера к буферу обмена.') }
  }

  return <div className="page-stack interview-page">
    <Link className="text-link back-link" to={`${paths.interview}?tab=history`}>К истории</Link>
    <PageHeader title="Разбор собеседования" description={`${session.config.title} · ${statuses[session.status]}`} />
    <div className="surface article-panel personal-study">
      <h2>Итог сессии</h2>
      <p>{formats[session.config.format]} · {timeLabel(interviewElapsed(session, session.endedAt ?? session.startedAt))} · Заданий {session.items.length}</p>
      <dl className="practice-metrics">
        <div><dt>Отвечено</dt><dd>{stats.answered}</dd></div><div><dt>Пропущено</dt><dd>{stats.skipped}</dd></div>
        <div><dt>Не знаю</dt><dd>{stats.unknown}</dd></div>
        <div><dt>Без ответа</dt><dd>{stats.unanswered}</dd></div>
      </dl>
      <div className="study-actions">
        <Button asChild><Link to={`${paths.interviewSetup}?repeat=${session.id}`}>Повторить сценарий</Link></Button>
        <Button variant="outline" onClick={() => { void copy() }}>Скопировать запрос для ChatGPT</Button>
      </div>
      {message && <p role="status">{message}</p>}
    </div>
    <div className="interview-result-grid">
      <section className="surface article-panel personal-study"><h2>Автоматическая проверка</h2>
        <dl className="practice-metrics"><div><dt>Проверено</dt><dd>{checked}</dd></div>
          <div><dt>Успешно</dt><dd>{stats.pass}</dd></div><div><dt>С ошибкой</dt><dd>{stats.fail}</dd></div>
          {!!stats.unavailable && <div><dt>Среда недоступна</dt><dd>{stats.unavailable}</dd></div>}
        </dl>
      </section>
      <section className="surface article-panel personal-study"><h2>Самооценка</h2>
        <p className="study-muted">Выберите оценку после сверки своего ответа с объяснением.</p>
        <dl className="practice-metrics"><div><dt>Ждут оценки</dt><dd>{stats.pending}</dd></div>
          {grades.map((grade, index) => <div key={grade}><dt>{grade}</dt><dd>{stats.self[index]}</dd></div>)}
        </dl>
      </section>
    </div>
    <section className="surface article-panel personal-study"><h2>Результаты по технологиям</h2>
      <ul className="personal-list">{[...new Set(session.items.map(({ moduleId }) => moduleId))].map((id) => {
        const totals = summarizeInterview(session, session.items.filter(({ moduleId }) => moduleId === id))
        return <li key={id}><strong>{findModule(id)?.title ?? id}</strong>
          <span className="study-muted">Автопроверки {totals.pass} успешно / {totals.fail} с ошибкой · самооценок {totals.self.reduce((sum, count) => sum + count, 0)} · ждут оценки {totals.pending}</span></li>
      })}</ul>
    </section>
    <section className="surface article-panel personal-study"><h2>Разбор заданий</h2>
      {session.items.map((item, index) => {
        const answer = session.answers[item.id]
        return <details key={item.id}>
          <summary>{index + 1}. <InlineCode text={item.prompt} /> <span className="study-muted">
            · <span>{answerStatus(answer, true)}</span>{answer?.elapsed !== undefined && ` · ${Math.floor(answer.elapsed / 1000)} с`}
          </span></summary>
          <AnswerReview item={item} answer={answer}>
            {needsGrade(item, answer) && <label className="personal-control">Самооценка задания {index + 1}
              <select value={answer?.grade ?? ''} onChange={(event) => {
                const value = event.target.value
                if (value) store.change(session.id, { kind: 'grade', id: item.id, grade: Number(value) as Grade })
              }}>
                <option value="" disabled>Выберите оценку</option>
                {grades.map((grade, number) => <option key={grade} value={number}>{grade}</option>)}
              </select></label>}
          </AnswerReview>
          <Button variant="outline" onClick={() => { void copy([item]) }}>Скопировать запрос по заданию {index + 1}</Button>
        </details>
      })}
    </section>
    <section className="surface article-panel personal-study"><h2>Рекомендации к подготовке</h2>
      {!recommendations.length && <p>Пока нет отмеченных затруднений. Для открытых ответов добавьте самооценку.</p>}
      <ul className="personal-list">{recommendations.map(({ item, reasons }) => {
        const key = topicKey(item.ref)
        const details = [...reasons].filter((reason) => reason !== 'Отмечено «Не знаю»' && reason !== 'Пропущено').join(' · ')
        return <li key={key}><strong>{item.topic}</strong>{details && <span className="study-muted">{details}</span>}
          <div className="study-actions">
            <Link className="text-link" to={paths.lesson(item.ref.moduleId, item.ref.lessonId)}>Повторить урок</Link>
            <Link className="text-link" to={`${paths.interviewSetup}?module=${item.moduleId}`}>Интервью по технологии</Link>
            <Button variant="outline" disabled={!!added[key]} onClick={() => setAdded({
              ...added, [key]: addInterviewRecommendation(study, item.ref),
            })}>Добавить в план обучения</Button>
          </div>
          {added[key] && <p role="status">{added[key]}</p>}
        </li>
      })}</ul>
    </section>
    <InterviewSaveStatus id={session.id} />
  </div>
}
