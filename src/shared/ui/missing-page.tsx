import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/shared/config/paths'
import { Button } from './button'
import { EmptyState } from './empty-state'
import { PageHeader } from './page-header'

export function MissingPage({ title = 'Страница не найдена', to = paths.home, linkLabel = 'На главную' }: {
  title?: string
  to?: string
  linkLabel?: string
}) {
  return (
    <div className="page-stack">
      <PageHeader title={title} />
      <EmptyState icon={FileQuestion} title="Адрес недоступен" description="Проверьте адрес или вернитесь в раздел по ссылке ниже.">
        <Button asChild variant="outline"><Link to={to}>{linkLabel}</Link></Button>
      </EmptyState>
    </div>
  )
}
