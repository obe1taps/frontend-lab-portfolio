import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { getTaskSequence } from '@/entities/practice/catalog'
import { paths } from '@/shared/config/paths'
import { Button } from '@/shared/ui/button'
import { ProgressMeter } from '@/shared/ui/progress-meter'

export function PracticeNextLink({ next, variant = 'outline', practiceSearch }: {
  next: { to: string; label: string; title?: string }
  variant?: 'outline' | 'default'
  practiceSearch?: string
}) {
  return <Button asChild variant={variant}>
    <Link to={next.to} title={next.title} state={practiceSearch ? { practiceSearch } : undefined}>{next.label}<ArrowRight size={16} aria-hidden="true" /></Link>
  </Button>
}

export function TaskNavigation({ sequence, next, solved, practiceSearch }: {
  sequence: ReturnType<typeof getTaskSequence>
  next: { to: string; label: string; title?: string }
  solved: number
  practiceSearch?: string
}) {
  return <nav className="surface practice-task-nav" aria-label="Навигация по заданиям">
    {sequence ? <>
      <div className="practice-task-position">
        <h2>{sequence.lesson.title}</h2>
        <p>Задание {sequence.index + 1} из {sequence.tasks.length}</p>
        <ProgressMeter label="Решённые задания урока" value={solved} max={sequence.tasks.length} compact />
        <p>Решено {solved} из {sequence.tasks.length}</p>
      </div>
      <div className="practice-task-links">
        {sequence.previous ? <Button variant="outline" asChild>
          <Link to={paths.task(sequence.previous.id)} state={practiceSearch ? { practiceSearch } : undefined}><ArrowLeft size={16} aria-hidden="true" />Предыдущее задание</Link>
        </Button> : <Button variant="outline" disabled><ArrowLeft size={16} aria-hidden="true" />Предыдущее задание</Button>}
        <div className="practice-task-next">
          <PracticeNextLink next={next} practiceSearch={practiceSearch} />
          {next.title && <span>{next.title}</span>}
        </div>
      </div>
    </> : <>
      <h2>Самостоятельное задание</h2>
      <PracticeNextLink next={next} />
    </>}
  </nav>
}
