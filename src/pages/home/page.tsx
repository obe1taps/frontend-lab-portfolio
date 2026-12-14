import { Link } from 'react-router'
import { BookOpen, ChevronRight } from 'lucide-react'
import { findModule } from '@/entities/curriculum/catalog'
import { ModuleCard } from '@/entities/curriculum/module-card'
import { useProgress } from '@/entities/learning-progress/model'
import { summarizeProgress } from '@/entities/learning-progress/selectors'
import { usePersonalStudy } from '@/features/study/personal-data'
import { paths } from '@/shared/config/paths'
import { PageHeader } from '@/shared/ui/page-header'
import { ContinueLearning, LearningStats, OverallProgress } from '@/widgets/dashboard/learning-overview'
import { ReviewQueue, UnfinishedPractice } from '@/widgets/dashboard/learning-queue'
import { TodayPlan } from '@/widgets/study/today-plan'

const foundationModules = ['javascript-basics', 'html', 'css'].map(findModule).filter((module) => module !== undefined)

export function HomePage() {
  const record = useProgress((state) => state.record)
  const model = usePersonalStudy()
  return (
    <div className="page-stack dashboard">
      <PageHeader title="Ваше обучение" description="Текущий урок, план на сегодня и ваш прогресс." />
      <ContinueLearning />
      <div className="home-learning-grid">
        <TodayPlan model={model} />
        <ReviewQueue model={model} />
        <UnfinishedPractice model={model} />
      </div>
      <div className="home-progress-grid">
        <OverallProgress />
        <LearningStats solved={model.data.practice.automatic + model.data.practice.manual} />
      </div>
      <section aria-labelledby="modules-heading">
        <div className="module-section-heading">
          <h2 id="modules-heading"><BookOpen size={20} aria-hidden="true" /> Учебные модули</h2>
          <Link className="text-link" to={paths.learn}>Все модули <ChevronRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="module-grid">
          {foundationModules.map((module) => <ModuleCard key={module.id} module={module} completed={summarizeProgress(record, module.id).read} heading="h3" />)}
        </div>
      </section>
    </div>
  )
}
