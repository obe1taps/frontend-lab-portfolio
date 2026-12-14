export function ProgressMeter({ label, value, max, compact = false }: {
  label: string
  value: number
  max: number
  compact?: boolean
}) {
  return (
    <progress className={compact ? 'meter meter-compact' : 'meter'} aria-label={label} value={value} max={max} />
  )
}
