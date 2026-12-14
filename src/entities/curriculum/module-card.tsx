import { Atom, ChevronRight, ClipboardCheck, GitBranch, Globe, Layers, MessagesSquare, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config/paths'
import { ProgressMeter } from '@/shared/ui/progress-meter'
import type { LearningModule } from './model'

const moduleIcons: Partial<Record<LearningModule['symbol'], LucideIcon>> = {
  atom: Atom, redux: Layers, network: Globe, git: GitBranch, test: ClipboardCheck, interview: MessagesSquare,
}

export function ModuleCard({ module, completed = 0, current = false, heading: Heading = 'h2' }: {
  module: LearningModule
  completed?: number
  current?: boolean
  heading?: 'h2' | 'h3'
}) {
  const Icon = moduleIcons[module.symbol]
  const available = module.lessons.filter(({ status }) => status === 'ready').length

  return (
    <Link className="surface module-card" data-current={current || undefined} to={paths.module(module.id)}>
      <div className="module-card-top">
        <span className={`icon-box module-symbol tone-${module.tone}`} aria-hidden="true">
          {Icon ? <Icon size={19} /> : module.symbol}
        </span>
        {current && <span className="status-pill tone-blue">Текущий модуль</span>}
        <ChevronRight className="module-chevron" size={17} aria-hidden="true" />
      </div>
      <Heading>{module.title}</Heading>
      <p>{module.description}</p>
      <div className="module-card-progress">
        {available > 0
          ? <><ProgressMeter compact label={`Прочитано: ${module.title}`} value={completed} max={available} /><span>{completed} / {available} прочитано</span></>
          : <span>{module.lessons.some(({ status }) => status === 'preview') ? 'Есть пример урока' : 'Материал готовится'}</span>}
      </div>
    </Link>
  )
}
