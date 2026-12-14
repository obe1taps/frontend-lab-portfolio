import { lazy, Suspense } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { dueReviews } from '@/entities/learning-progress/personal-study'
import { usePersonalStudy } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { usePageTab } from '@/shared/lib/use-page-tab'
import { Button } from '@/shared/ui/button'
import { PageHeader } from '@/shared/ui/page-header'
import { PageTabs } from '@/shared/ui/page-tabs'
import { ReviewHistory, ReviewPractice } from '@/widgets/study/review-lists'

const ReviewErrors = lazy(() => import('@/widgets/study/review-errors').then(({ ReviewErrors }) => ({ default: ReviewErrors })))
const ReviewSession = lazy(() => import('@/widgets/study/review-session').then(({ ReviewSession }) => ({ default: ReviewSession })))

const tabs = [
  { id: 'questions', title: 'Вопросы' }, { id: 'practice', title: 'Практика' },
  { id: 'errors', title: 'Ошибки' }, { id: 'history', title: 'История' },
] as const

export function ReviewPage() {
  const model = usePersonalStudy()
  const { hash } = useLocation()
  const activeTab = usePageTab(tabs, 'questions')
  if (hash === '#today-plan') return <Navigate to={`${paths.home}#today-plan`} replace />
  const queued = dueReviews(model.data, model.settings, model.today)
  const errors = model.data.review.filter(({ schedule }) => schedule.errors > 0)
  const fixed = errors.filter(({ schedule }) => schedule.last.correct).length
  const metrics = [
    ['К повторению', queued.length, 'blue'],
    ['Актуальные ошибки', errors.length - fixed, 'amber'],
    ['Исправлено', fixed, 'green'],
  ] as const

  return <div className="page-stack review-page">
    <PageHeader title="Повторение" description="Вернитесь к вопросам и задачам, которые пора закрепить." />
    <dl className="review-summary">{metrics.map(([label, amount, tone]) => <div key={label} data-tone={tone}>
      <dt>{label}</dt><dd>{amount}</dd>
    </div>)}</dl>
    {activeTab.selected !== 'questions' && model.activeSession && <div className="surface review-resume">
      <div><strong>Сессия уже начата</strong><p className="study-muted">Вопрос {model.activeSession.index + 1} из {model.activeSession.questions.length}</p></div>
      <Button asChild><Link to={paths.reviewSession(model.activeSession.id)}>Продолжить повторение</Link></Button>
    </div>}
    <PageTabs tabs={tabs} selected={activeTab.selected} onSelect={activeTab.select} label="Разделы повторения">
      <Suspense fallback={<p role="status" className="surface panel-loading">Загружаем раздел…</p>}>
        {activeTab.selected === 'questions' && <ReviewSession model={model} />}
        {activeTab.selected === 'practice' && <ReviewPractice queued={queued} />}
        {activeTab.selected === 'errors' && <ReviewErrors model={model} />}
        {activeTab.selected === 'history' && <ReviewHistory model={model} />}
      </Suspense>
    </PageTabs>
  </div>
}
