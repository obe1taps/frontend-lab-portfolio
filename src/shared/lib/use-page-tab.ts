import { useSearchParams } from 'react-router'

export function usePageTab<T extends string>(tabs: readonly { id: T }[], initial: T) {
  const [params, setParams] = useSearchParams()
  const selected = tabs.find(({ id }) => id === params.get('tab'))?.id ?? initial

  function select(id: T) {
    if (id === selected) return
    const next = new URLSearchParams(params)
    next.set('tab', id)
    setParams(next)
  }

  return { selected, select }
}
