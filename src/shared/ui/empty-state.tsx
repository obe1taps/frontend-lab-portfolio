import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function EmptyState({ icon: Icon, title, description, children }: {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="surface empty-state" aria-label={title}>
      <span className="icon-box tone-blue"><Icon size={21} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  )
}
