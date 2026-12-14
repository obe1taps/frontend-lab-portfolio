import { ChevronRight, Menu, Terminal, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatches } from 'react-router'
import { applyTheme, useTheme } from '@/features/theme/model'
import { ThemeToggle } from '@/features/theme/theme-toggle'
import { useWorkspaceAccount } from '@/features/auth/workspace-account'
import { SearchDialog } from '@/features/search/search-dialog'
import { LegacyImportOffer, SyncIndicator } from '@/features/sync/status'
import { paths } from '@/shared/config/paths'
import { registrationEnabled } from '@/shared/api/supabase/config'
import { homeLink, learningLinks, mobileMore, mobilePrimary, personalLinks, settingsLink } from './navigation'

function Brand() {
  return (
    <Link to={paths.home} className="brand" aria-label="Frontend Lab — главная">
      <span className="brand-mark"><Terminal size={21} aria-hidden="true" /></span>
      <span>Frontend<span className="brand-lab"> Lab</span></span>
    </Link>
  )
}

function NavigationLink({ item, className = 'nav-link' }: { item: typeof homeLink; className?: string }) {
  const { icon: Icon, label, to } = item

  return (
    <NavLink to={to} end={to === paths.home} className={className}>
      <Icon size={18} aria-hidden="true" /><span>{label}</span>
    </NavLink>
  )
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand /></div>
      <nav className="sidebar-nav" aria-label="Основная навигация">
        <NavigationLink item={homeLink} />
        <div className="nav-group">
          <p>Обучение</p>
          {learningLinks.map((item) => <NavigationLink key={item.to} item={item} />)}
        </div>
        <div className="nav-group">
          <p>Личное</p>
          {personalLinks.map((item) => <NavigationLink key={item.to} item={item} />)}
        </div>
        <div className="sidebar-settings"><NavigationLink item={settingsLink} /></div>
      </nav>
      <div className="sidebar-status">
        <SyncIndicator />
      </div>
    </aside>
  )
}

function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const isMoreActive = mobileMore.some((item) => item.to === pathname || pathname.startsWith(`${item.to}/`))
  const Icon = isOpen ? X : Menu

  return (
    <nav className="mobile-nav" aria-label="Мобильная навигация" onKeyDown={(event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
        trigger.current?.focus()
      }
    }}>
      {isOpen && <div className="mobile-backdrop" aria-hidden="true" onClick={() => setIsOpen(false)} />}
      <div className="mobile-tabs">
        {mobilePrimary.map((item) => <NavigationLink key={item.to} item={item} className="tab-link" />)}
        <button ref={trigger} type="button" className={`tab-link${isMoreActive ? ' active' : ''}`} aria-expanded={isOpen} aria-controls="mobile-more" onClick={() => setIsOpen(!isOpen)}>
          <Icon size={18} aria-hidden="true" /> <span>Ещё</span>
        </button>
        <div id="mobile-more" className="surface mobile-more" hidden={!isOpen} onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('a')) setIsOpen(false)
        }}>
          {mobileMore.map((item) => <NavigationLink key={item.to} item={item} />)}
          <div className="mobile-sync-status"><SyncIndicator /></div>
        </div>
      </div>
    </nav>
  )
}

export function AppShell() {
  const theme = useTheme((state) => state.theme)
  const { pathname, search, hash } = useLocation()
  const account = useWorkspaceAccount()
  const handle = useMatches().at(-1)?.handle
  const label = typeof handle === 'string' ? handle : 'Обзор'

  useLayoutEffect(() => applyTheme(theme), [theme])
  useEffect(() => {
    document.title = `${label} · Frontend Lab`
  }, [label])
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const scrollToAnchor = () => {
      const target = document.getElementById(hash.slice(1))
      target?.scrollIntoView?.()
      return !!target
    }
    if (scrollToAnchor()) return
    window.scrollTo(0, 0)
    const main = document.getElementById('main-content')
    if (!main) return
    const observer = new MutationObserver(() => { if (scrollToAnchor()) observer.disconnect() })
    observer.observe(main, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, hash])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">К содержанию</a>
      <Sidebar />
      <div className="workspace">
        <header className="topbar">
          <div className="desktop-crumb">
            <span>Рабочее пространство</span><ChevronRight size={14} aria-hidden="true" /><span>{label}</span>
          </div>
          <div className="mobile-brand"><Brand /></div>
          <div className="topbar-actions"><SearchDialog /><ThemeToggle /></div>
        </header>
        {!account && <div className="guest-strip">
          <p>Демонстрационный режим. Прогресс хранится в браузере.</p>
          <nav aria-label="Действия в демо">
            <Link to={paths.login} state={{ from: `${pathname}${search}${hash}` }}>Войти</Link>
            {registrationEnabled && <Link to={paths.register}>Создать аккаунт</Link>}
            <Link to={paths.publicHome}>На сайт</Link>
          </nav>
        </div>}
        <main className="page-container" id="main-content" tabIndex={-1}>
          {pathname !== paths.settings && <LegacyImportOffer />}
          <Outlet />
        </main>
      </div>
      <MobileNavigation key={pathname} />
    </div>
  )
}
