import { ChevronRight, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'
import { searchMaterials } from './model'

export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const resultsList = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const results = searchMaterials(query)

  function openSearch() {
    if (!dialog.current?.open) dialog.current?.showModal()
    input.current?.focus()
    input.current?.select()
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && (event.code === 'KeyK' || event.key.toLowerCase() === 'k')) {
        event.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <>
      <Button className="search-trigger" variant="outline" aria-label="Поиск по материалам" aria-haspopup="dialog" onClick={openSearch}>
        <Search size={17} aria-hidden="true" /><span>Поиск</span><kbd>Ctrl K</kbd>
      </Button>
      <dialog className="surface search-dialog" ref={dialog} aria-labelledby="search-heading" onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}>
        <div className="search-panel">
          <form className="search-input-row" role="search" onSubmit={(event) => {
            event.preventDefault()
            resultsList.current?.querySelector('a')?.click()
          }}>
            <Search size={19} aria-hidden="true" />
            <label id="search-heading" className="sr-only" htmlFor="global-search">Поиск по материалам</label>
            <input id="global-search" ref={input} type="search" placeholder="Тема, метод или задача" value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && results.length) {
                  event.preventDefault()
                  resultsList.current?.querySelector('a')?.focus()
                }
              }} />
            <Button size="icon" variant="ghost" aria-label="Закрыть поиск" onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></Button>
          </form>
          <div className="search-results">
            {!query.trim() && <p>Попробуйте «переменная», «const» или «array».</p>}
            {!!query.trim() && <p aria-live="polite">{results.length ? `Результатов: ${results.length}` : 'По этому запросу ничего не найдено.'}</p>}
            <ul className="queue-list" ref={resultsList}>
              {results.map((result) => (
                <li key={result.href}>
                  <Link className="queue-row" to={result.href} onClick={() => dialog.current?.close()}>
                    <span className="queue-item-text"><strong>{result.title}</strong><span>{result.kind} · {result.detail}</span></span>
                    <ChevronRight className="queue-chevron" size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  )
}
