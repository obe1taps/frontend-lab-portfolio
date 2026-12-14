import { useId, useRef, type ReactNode } from 'react'

export function PageTabs<T extends string>({ tabs, selected, onSelect, label, children }: {
  tabs: readonly { id: T; title: string }[]
  selected: T
  onSelect: (id: T) => void
  label: string
  children: ReactNode
}) {
  const prefix = useId()
  const buttons = useRef(new Map<T, HTMLButtonElement>())
  return <>
    <div className="page-tabs" role="tablist" aria-label={label}>
      {tabs.map(({ id, title }, index) => <button
        type="button" key={id} role="tab" id={`${prefix}-${id}`}
        aria-selected={selected === id} aria-controls={`${prefix}-panel`} tabIndex={selected === id ? 0 : -1}
        ref={(button) => { if (button) buttons.current.set(id, button); else buttons.current.delete(id) }}
        onClick={() => onSelect(id)}
        onKeyDown={(event) => {
          const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
            : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length
              : event.key === 'ArrowRight' ? (index + 1) % tabs.length : -1
          const next = tabs[target]
          if (!next) return
          event.preventDefault()
          onSelect(next.id)
          buttons.current.get(next.id)?.focus()
        }}
      >{title}</button>)}
    </div>
    <div className="page-tab-panel" role="tabpanel" id={`${prefix}-panel`} aria-labelledby={`${prefix}-${selected}`} tabIndex={0}>
      {children}
    </div>
  </>
}
