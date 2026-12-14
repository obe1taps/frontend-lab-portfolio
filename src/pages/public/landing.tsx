import { ArrowRight, BookOpen, Braces, Check, ClipboardList, Cloud, Layers3, MessagesSquare, Terminal } from 'lucide-react'
import { useLayoutEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { catalogSummary } from 'virtual:public-catalog'
import { applyTheme, useTheme } from '@/features/theme/model'
import { ThemeToggle } from '@/features/theme/theme-toggle'
import { registrationEnabled } from '@/shared/api/supabase/config'
import { paths } from '@/shared/config/paths'
import { demoLink } from '@/shared/config/workspace'
import { Button } from '@/shared/ui/button'
import './landing.css'

const headline = 'Изучай frontend. Пиши код. Готовься к собеседованиям.'
const description = 'Frontend Lab — учебная среда с теорией, самопроверкой, редактором кода, персональным планом и тренировочными интервью.'
const exampleLesson = paths.lesson('javascript-basics', 'arrays')
const quickLinks = [
  { icon: BookOpen, label: 'Прочитать урок', note: 'Массивы в JavaScript', to: exampleLesson },
  { icon: Braces, label: 'Написать и проверить код', note: 'Сумма элементов массива', to: paths.task('sum-numbers') },
  { icon: ClipboardList, label: 'Пройти самопроверку', note: 'Короткий тест по массивам', to: `${exampleLesson}#quiz` },
  { icon: MessagesSquare, label: 'Начать интервью', note: 'Быстрая проверка JavaScript', to: `${paths.interviewSetup}?preset=js-quick` },
]
const features = [
  { icon: BookOpen, label: 'Теория и самопроверка', description: 'Читайте уроки с примерами и проверяйте понимание темы короткими тестами.' },
  { icon: Braces, label: 'Практика с автопроверкой', description: 'Пишите JavaScript, HTML, CSS, TypeScript, React и Redux в редакторе. Смотрите результаты по тестовым случаям.' },
  { icon: MessagesSquare, label: 'Технические собеседования', description: 'Выбирайте сценарий и режим. После интервью изучайте разбор и отмечайте, что стоит повторить.' },
  { icon: Layers3, label: 'Персональное обучение', description: 'Следуйте плану, повторяйте ошибки через интервалы и отслеживайте освоенные темы на карте знаний.' },
  { icon: Cloud, label: 'Прогресс на разных устройствах', description: 'Смотрите историю, избранное и аналитику. В аккаунте учебный прогресс синхронизируется между устройствами.' },
]

function PublicChrome({ children }: { children: React.ReactNode }) {
  const theme = useTheme((state) => state.theme)
  useLayoutEffect(() => applyTheme(theme), [theme])
  return <div className="public-page">
    <a className="skip-link" href="#public-main">К содержанию</a>
    <header className="public-header">
      <div className="public-wrap public-bar">
        <Link className="brand" to={paths.publicHome} aria-label="Frontend Lab — главная"><span className="brand-mark"><Terminal size={21} aria-hidden="true" /></span><span>Frontend<span className="brand-lab"> Lab</span></span></Link>
        <nav className="public-nav" aria-label="Публичная навигация"><Link to="/#features">Возможности</Link><Link to="/#program">Программа</Link><Link className="public-mobile-start" to={paths.home}>Начать обучение</Link></nav>
        <div className="public-header-actions"><ThemeToggle /><Button variant="ghost" asChild><Link to={paths.login}>Войти</Link></Button><Button className="public-header-start" asChild><Link to={paths.home}>Начать обучение</Link></Button></div>
      </div>
    </header>
    {children}
    <footer className="public-footer"><div className="public-wrap public-footer-inner">
      <div><strong>Frontend Lab</strong><p>Учебная среда для практики и подготовки к собеседованиям.</p><p>В демо прогресс сохраняется в текущем браузере.</p></div>
      <nav aria-label="Ссылки сайта"><Link to="/#features">Возможности</Link><Link to="/#program">Программа</Link><Link to={paths.privacy}>Обработка данных</Link><Link to={paths.login}>Войти</Link></nav>
    </div></footer>
  </div>
}

export function LandingPage() {
  const { hash, search } = useLocation()
  const callback = new URLSearchParams(hash.slice(1))
  const type = callback.get('type')
  const emailCallback = callback.has('access_token') || callback.has('error_code') || new URLSearchParams(search).has('error_code')
  useLayoutEffect(() => {
    document.title = 'Frontend Lab — изучение frontend и подготовка к собеседованиям'
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.()
    else window.scrollTo(0, 0)
  }, [hash])
  if (hash === '#today-plan') return <Navigate to={`${paths.home}${hash}`} replace />
  if (emailCallback) return <Navigate to={`${type === 'recovery' ? paths.resetPassword : paths.confirmEmail}${search}${hash}`} replace />

  const metrics = [[catalogSummary.modules.length, 'модулей'], [catalogSummary.lessons, 'урока'], [catalogSummary.tasks, 'задания'], [catalogSummary.quizzes, 'вопросов самопроверки'], [catalogSummary.interviews, 'вопроса для интервью']] as const
  return <PublicChrome>
    <main id="public-main" className="public-wrap">
      <section className="public-hero" aria-labelledby="public-title">
        <div className="public-hero-content"><h1 id="public-title">{headline}</h1><p>{description}</p>
          <div className="public-actions"><Button asChild><Link to={demoLink()}>Попробовать без регистрации <ArrowRight size={18} aria-hidden="true" /></Link></Button>
            {registrationEnabled && <Button asChild variant="outline"><Link to={paths.register}>Создать аккаунт</Link></Button>}
          </div>
        </div>
        <figure className="public-preview surface" aria-label="Пример задачи и её автопроверок">
          <figcaption><Terminal size={17} aria-hidden="true" /><span>JavaScript Playground</span><span className="public-preview-note">Пример</span></figcaption>
          <div className="public-preview-body"><p>Сумма элементов массива</p>
            <pre><code><span>function</span>{' sumNumbers(numbers) {\n  '}<span>return</span>{' numbers.reduce((sum, n) => sum + n, 0)\n}'}</code></pre>
            <ul aria-label="Ожидаемые результаты">{['[2, 5, −1] → 6', '[] → 0', '[−8, −1] → −9'].map((test) => <li key={test}><Check size={15} aria-hidden="true" /><code>{test}</code></li>)}</ul>
            <Link className="text-link" to={demoLink(paths.task('sum-numbers'))}>Открыть задачу <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </figure>
      </section>
      <dl className="public-metrics" aria-label="Показатели каталога">{metrics.map(([count, label]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
      <section className="public-section" aria-labelledby="try-title">
        <h2 id="try-title">Попробуйте на практике</h2>
        <ul className="public-quick">{quickLinks.map(({ icon: Icon, label, note, to }) => <li key={to}><Link className="surface" to={demoLink(to)}><Icon size={20} aria-hidden="true" /><span><strong>{label}</strong><small>{note}</small></span><ArrowRight size={16} aria-hidden="true" /></Link></li>)}</ul>
      </section>
      <section className="public-section" id="features" aria-labelledby="features-title"><h2 id="features-title">Возможности платформы</h2>
        <ul className="public-features">{features.map(({ icon: Icon, label, description }) => <li key={label}><Icon size={21} aria-hidden="true" /><div><h3>{label}</h3><p>{description}</p></div></li>)}</ul>
      </section>
      <section className="public-section" id="program" aria-labelledby="program-title"><div className="public-section-heading"><h2 id="program-title">Учебная программа</h2><Link className="text-link" to={demoLink(paths.learn)}>Открыть всю программу <ArrowRight size={16} aria-hidden="true" /></Link></div>
        <ul className="public-modules">{catalogSummary.modules.map(({ id, title, symbol, tone, lessons }) => <li key={id}><Link to={demoLink(paths.module(id))}><span className={`tag tone-${tone}`} aria-hidden="true">{symbol}</span><strong>{title}</strong><span>{lessons} ур.</span></Link></li>)}</ul>
      </section>
      <section className="public-section public-steps" aria-labelledby="steps-title"><h2 id="steps-title">Как проходит обучение</h2><ol>{['Изучи теорию', 'Проверь знания', 'Реши задачи', 'Повтори ошибки', 'Пройди интервью'].map((step) => <li key={step}>{step}</li>)}</ol><Button variant="outline" asChild><Link to={demoLink()}>Открыть демо <ArrowRight size={16} aria-hidden="true" /></Link></Button></section>
    </main>
  </PublicChrome>
}

export function DataPage() {
  useLayoutEffect(() => { document.title = 'Обработка данных · Frontend Lab' }, [])
  return <PublicChrome><main id="public-main" className="public-wrap public-data">
    <h1>Обработка данных</h1>
    <h2>Демонстрационный режим</h2><p>Браузер хранит уроки, ответы, избранное, черновики кода, настройки и интервью локально. Очистка данных сайта удалит эту копию. Демонстрация работает без создания учётной записи.</p>
    <h2>Учётная запись</h2><p>Supabase Auth обрабатывает email, пароль и сессию. После входа учебные данные сохраняются в облаке и привязываются к вашему аккаунту. Перенос локального прогресса предлагается отдельно.</p>
    <h2>Редактор и письма</h2><p>Код проверяется в браузере. Вход и восстановление пароля могут использовать проверку hCaptcha, если она настроена. Письма подтверждения и восстановления отправляет поставщик, подключённый к Supabase.</p>
    <Link className="text-link" to={paths.publicHome}>На главную</Link>
  </main></PublicChrome>
}
