import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { PracticeTask } from '@/entities/practice/model'
import { getPracticeOutcome, type PracticeStatus } from '@/entities/practice/selectors'
import { paths } from '@/shared/config/paths'
import { InlineCode } from '@/shared/ui/inline-code'
import { practiceStatuses } from './status-labels'

interface TaskProgress {
  status: PracticeStatus
  due: boolean
  manualRequired: boolean
}

export function PracticeCount({ solved, total }: { solved: number; total: number }) {
  if (!total) return null
  const tone = solved === total ? 'green' : solved ? 'blue' : 'neutral'
  return <span className={`status-pill tone-${tone}`}>Практика: {solved}/{total}</span>
}

export function TaskProgressBadges({ status, due, manualRequired }: TaskProgress) {
  const [label, tone] = practiceStatuses[status]
  return <span className="practice-badges">
    <span className={`status-pill tone-${tone}`}>{label}</span>
    {due && <span className="status-pill tone-yellow">К повторению</span>}
    {manualRequired && <span className="status-pill tone-neutral">Ручная проверка</span>}
  </span>
}

export function LessonTaskList({ tasks, progress, due }: {
  tasks: readonly PracticeTask[]
  progress: Parameters<typeof getPracticeOutcome>[1]
  due: ReadonlySet<string>
}) {
  return <ul className="queue-list practice-lesson-list" aria-label="Задания урока">
    {tasks.map((task) => {
      const { status, manualRequired } = getPracticeOutcome(task, progress)
      return <li key={task.id}>
        <Link className="queue-row" to={paths.task(task.id)}>
          <span className="queue-item-text">
            <strong><InlineCode text={task.title} /></strong>
            <TaskProgressBadges status={status} manualRequired={manualRequired} due={due.has(task.id)} />
          </span>
          <ChevronRight className="queue-chevron" size={16} aria-hidden="true" />
        </Link>
      </li>
    })}
  </ul>
}
