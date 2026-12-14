import { lazy, Suspense, useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps } from 'react'
import { ChevronRight, CircleCheck, CircleX, Play, RotateCcw, Square } from 'lucide-react'
import { Link } from 'react-router'
import { findLesson, findModule } from '@/entities/curriculum/catalog'
import { difficultyLabels } from '@/entities/curriculum/model'
import { getTaskSequence } from '@/entities/practice/catalog'
import { usePractice, usePracticeController } from '@/entities/practice/context'
import { canAutoCheck, getPracticeFormat, getWorkbenchStarter, prepareExecution } from '@/entities/practice/execution'
import { createPracticePrompt, inputsText } from '@/entities/practice/feedback'
import { formatExpected, type PracticeTask, type TaskCase } from '@/entities/practice/model'
import { getPlaygroundTask } from '@/entities/practice/playground-catalog'
import { runPlaygroundChecks } from '@/entities/practice/playground-checks'
import { playgroundSource, readPlaygroundFiles, serializePlaygroundFiles, type PlaygroundFiles } from '@/entities/practice/playground-files'
import { isDraftConflict, repeatDraftKey, type PracticeAttempt, type PracticeCaseResult } from '@/entities/practice/progress'
import { newestFirst, passedAll, practiceSummary } from '@/entities/practice/selectors'
import { getTypeScriptTask, typeCases } from '@/entities/practice/typescript-catalog'
import { checkTypeScriptTask } from '@/entities/practice/typescript-checks'
import { dismissPracticeCheck, notifyPracticeError, notifyPracticeResult } from '@/features/practice/check-toast'
import type { PracticeEditorHandle } from '@/features/practice/editor'
import { PlaygroundPreview, type PreviewFeedback } from '@/features/practice/playground-preview'
import { useTheme } from '@/features/theme/model'
import { paths } from '@/shared/config/paths'
import { maxSourceLength, type ConsoleLine, type ExecutionError } from '@/shared/lib/code-execution/protocol'
import { runCode } from '@/shared/lib/code-execution/runner'
import type { CodingSubmission } from '@/entities/interview/model'
import { typescriptSourceLimit, typescriptVersion, type TypeScriptReport } from '@/shared/lib/typescript-playground/protocol'
import { Button } from '@/shared/ui/button'
import { CodeBlock } from '@/shared/ui/code-block'
import { DemoBadge } from '@/shared/ui/demo-badge'
import { InlineCode } from '@/shared/ui/inline-code'
import { PageHeader } from '@/shared/ui/page-header'
import { CaseResults, FormatError } from './check-results'
import { TaskNavigation } from './task-navigation'
import { TypeScriptResults } from './typescript-results'

const PracticeEditor = lazy(() => import('@/features/practice/editor'))
const desktopQuery = '(min-width: 900px) and (pointer: fine)'

function watchDesktop(callback: () => void) {
  const media = window.matchMedia?.(desktopQuery)
  media?.addEventListener('change', callback)
  return () => media?.removeEventListener('change', callback)
}

function readDesktop() { return window.matchMedia?.(desktopQuery).matches ?? false }

const noDesktop = () => false
const fontKey = 'frontend-lab-editor-font'

function readFont() {
  try {
    const saved = Number(window.localStorage.getItem(fontKey))
    return [12, 14, 16, 18, 20].includes(saved) ? saved : 14
  } catch { return 14 }
}

function Examples({ cases }: { cases: readonly TaskCase[] }) {
  return <><h2>Примеры</h2>
    <div className="example-list">{cases.slice(0, 2).map((fixture, index) => <dl className="case-values" key={index}>
      <dt>Вход</dt><dd><code>{inputsText(fixture)}</code></dd>
      <dt>Ожидается</dt><dd><code>{formatExpected(fixture)}</code></dd>
    </dl>)}</div>
  </>
}

function fileViews(files: PlaygroundFiles) {
  return Object.entries(files).flatMap(([fileName, value]) => value === undefined ? [] : [{
    fileName, value, language: fileName === 'index.html' ? 'html' as const : fileName === 'styles.css' ? 'css' as const
      : fileName.endsWith('.jsx') ? 'javascript' as const : 'typescript' as const,
  }])
}

function SavedFiles({ files }: { files: PlaygroundFiles }) {
  return fileViews(files).map(({ fileName, value, language }) => <section className="practice-file-copy" key={fileName}>
    <h3>{fileName}</h3><CodeBlock code={value} language={language === 'html' ? 'xml' : /\.[jt]sx$/.test(fileName) ? 'tsx' : language} />
  </section>)
}

function AttemptSource({ attempt, fileStarter, entryFile, language }: {
  attempt: PracticeAttempt; fileStarter?: PlaygroundFiles; entryFile?: keyof PlaygroundFiles; language: ComponentProps<typeof CodeBlock>['language']
}) {
  const controller = usePracticeController()
  const [source, setSource] = useState(attempt.source)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  async function load() {
    const operation = new AbortController()
    request.current = operation
    setLoading(true)
    setFailed(false)
    try {
      const value = await controller.attemptSource(attempt.id, operation.signal)
      if (!operation.signal.aborted) {
        setSource(value)
        if (value === undefined) setFailed(true)
      }
    } catch {
      if (!operation.signal.aborted) setFailed(true)
    } finally {
      if (!operation.signal.aborted) setLoading(false)
    }
  }
  return <details onToggle={(event) => setExpanded(event.currentTarget.open)}><summary>Код попытки</summary>
    {expanded && (source !== undefined ? fileStarter ? <SavedFiles files={readPlaygroundFiles(source, fileStarter, entryFile)} />
      : <CodeBlock code={source} language={language} /> : attempt.sourceAvailable ? <>
        <Button variant="outline" disabled={loading} onClick={() => { void load() }}>{loading ? 'Загружаем код…' : 'Загрузить сохранённый код'}</Button>
        {failed && <p role="status">Код попытки недоступен. Проверьте подключение и повторите загрузку.</p>}
      </> : <p className="study-muted">Для этой попытки снимок кода отсутствует.</p>)}
  </details>
}

const syncLabels = {
  local: 'Сохранено в браузере',
  saved: 'Сохранено в облаке',
  pending: 'Сохранено в браузере · ждёт отправки',
  offline: 'Сохранено в браузере · нет сети',
  error: 'Ошибка отправки · черновик в браузере',
} as const

export function TaskWorkspace({ task, demo = false, interview, onModeChange, repeatOn, practiceSearch, session }: {
  task: PracticeTask; demo?: boolean; interview: boolean; onModeChange?: (interview: boolean) => void; repeatOn?: string; practiceSearch?: string
  session?: { code?: string; onEdit: (code: string) => void; onSubmit: (submission: CodingSubmission) => void }
}) {
  const desktop = useSyncExternalStore(watchDesktop, readDesktop, noDesktop)
  const theme = useTheme((state) => state.theme)
  const controller = usePracticeController()
  const draftKey = repeatOn ? repeatDraftKey(task.id, repeatOn) : task.id
  const receipt = usePractice((state) => state.drafts[draftKey])
  const ordinaryDraft = usePractice((state) => state.drafts[task.id])
  const sync = usePractice((state) => state.sync)
  const cacheError = usePractice((state) => state.cacheError)
  const attempts = usePractice((state) => state.attempts)
  const recorded = session ? [] : Object.values(attempts).flatMap((entry) => entry ? [entry.attempt] : [])
  const history = recorded.filter((attempt) => attempt.taskId === task.id).sort(newestFirst)
  const currentHistory = history.filter((attempt) => attempt.repeatOn === repeatOn)
  const latestCheck = currentHistory.find((entry) => entry.mode === 'auto')
  const playground = getPlaygroundTask(task.id)
  const typed = getTypeScriptTask(task.id)
  const fileStarter = playground?.starter ?? typed?.starter
  const starter = fileStarter ? serializePlaygroundFiles(fileStarter) : getWorkbenchStarter(task)
  const draft = session ? undefined : receipt?.pending ?? receipt?.saved
  const code = session ? session.code ?? starter : draft?.code ?? starter
  const strict = !!session && interview
  const manuallyChecked = currentHistory.some((entry) => entry.mode === 'manual')
  const revealHistory = !repeatOn || currentHistory.length > 0
  const previousAttempt = history.find((attempt) => attempt.repeatOn !== repeatOn && (passedAll(attempt) || attempt.mode === 'manual'))
    ?? history.find((attempt) => attempt.repeatOn !== repeatOn)
  const comparison = repeatOn && previousAttempt && currentHistory[0]
    ? [previousAttempt, currentHistory[0]] as const : undefined
  const format = getPracticeFormat(task)
  const js = canAutoCheck(task) ? task : undefined
  const typedCases = typed ? typeCases(typed) : []
  const runtimeCases = typed?.runtime?.cases ?? []
  const cases = typed ? [...typedCases, ...runtimeCases] : playground?.checks ?? (task.kind !== 'analysis' ? task.cases : [])
  const auto = !!js || !!playground?.checks.length || !!typed
  const canRun = !strict && (!!js || !!playground || !!typed?.runtime)
  const manual = playground?.manual ?? typed?.manual
  const files = fileStarter ? readPlaygroundFiles(code, fileStarter, typed?.entryFile) : undefined
  const editorFiles = files ? fileViews(files) : undefined
  const source = playground && files ? playgroundSource(files, playground.fixture) : undefined
  const lesson = findLesson(task.moduleId, task.lessonId)
  const hints = task.hint ? [task.hint] : lesson?.status === 'ready' ? lesson.cheatSheet : []
  const sequence = getTaskSequence(task)
  const summary = sequence && practiceSummary(sequence.tasks, {}, recorded)
  const catalog = paths.practice + (practiceSearch ?? '')
  const next = sequence?.next ? { to: paths.task(sequence.next.id), label: 'Следующее задание', title: sequence.next.title }
    : sequence?.nextLesson ? { to: paths.lesson(task.moduleId, sequence.nextLesson.id), label: 'Следующий урок', title: sequence.nextLesson.title }
    : sequence ? { to: paths.learn, label: 'К программе обучения' } : { to: catalog, label: 'К каталогу заданий' }
  const [hint, setHint] = useState(false)
  const [solution, setSolution] = useState<'hidden' | 'confirm' | 'visible'>('hidden')
  const [reset, setReset] = useState(false)
  const [fontSize, setFontSize] = useState(readFont)
  const [copyStatus, setCopyStatus] = useState('')
  const [operation, setOperation] = useState<'run' | 'submit'>()
  const busy = operation !== undefined
  const submitting = operation === 'submit'
  const [stopped, setStopped] = useState(false)
  const [fileName, setFileName] = useState(format.fileName)
  const [refresh, setRefresh] = useState(0)
  const [formatting, setFormatting] = useState(false)
  const [previewFeedback, setPreviewFeedback] = useState<PreviewFeedback>({})
  const [manualCriteria, setManualCriteria] = useState<string[]>([])
  const [oversized, setOversized] = useState(false)
  const editorFile = editorFiles?.find((item) => item.fileName === fileName)
  const [output, setOutput] = useState<{
    kind: 'run' | 'check'; code: string; logs: ConsoleLine[];
    value?: string; markup?: string; error?: ExecutionError; tests?: PracticeCaseResult[]; attemptId?: string; typescript?: TypeScriptReport
  }>()
  const active = useRef<AbortController | undefined>(undefined)
  const editor = useRef<PracticeEditorHandle>(null)
  const formattingFile = useRef(false)
  const toastId = useId()
  const reactPreview = output?.markup !== undefined && output.code === code
    ? { html: output.markup, css: files?.['styles.css'] ?? '' } : undefined

  useEffect(() => () => {
    active.current?.abort()
    dismissPracticeCheck(toastId)
  }, [toastId])

  function changeMode(isInterview: boolean) {
    onModeChange?.(isInterview)
    setHint(false)
    setSolution('hidden')
  }

  function stop() {
    if (!active.current) return
    active.current?.abort()
    setOperation(undefined)
    setStopped(true)
  }

  async function execute(check: boolean, typeOnly = false, submit = false) {
    if (active.current || formattingFile.current || (check && !auto)) return
    if (source && !check) { setRefresh((value) => value + 1); return }
    if (!source && !js && !typed) return
    const run = new AbortController()
    active.current = run
    setOperation(submit ? 'submit' : 'run')
    setStopped(false)
    setCopyStatus('')
    function reportError(error: ExecutionError) {
      if (session && submit) {
        session.onSubmit({ source: code, error })
        return
      }
      setOutput({ kind: check ? 'check' : 'run', code, logs: [], error })
      if (check && !session) notifyPracticeError(toastId, error)
    }
    function reportChecks(tests: PracticeCaseResult[], logs: ConsoleLine[]) {
      if (session && submit) {
        session.onSubmit({ source: code, tests })
        return
      }
      const attemptId = session ? undefined : controller.addAttempt(task.id, 'auto', tests, { repeatOn, source: code })
      setOutput({ kind: 'check', code, logs, tests, attemptId })
      if (!session) notifyPracticeResult({ id: toastId, cases, results: tests, controller, taskId: draftKey, attemptId, code, manualRequired: !!manual })
    }
    try {
      if (typed && editorFiles) {
        const intent = typeOnly ? 'types' : check ? 'check' : 'run'
        const outcome = await checkTypeScriptTask(typed,
          Object.fromEntries(editorFiles.map(({ fileName, value }) => [fileName, value])),
          intent, draft?.revision ?? null, run.signal)
        if (run.signal.aborted) return
        const tests = outcome.tests
        if (session && submit) {
          session.onSubmit({ source: code, tests, typescript: outcome.report, error: outcome.error })
          return
        }
        const attemptId = tests && !session ? controller.addAttempt(task.id, 'auto', tests, { repeatOn, source: code }) : undefined
        setOutput({ kind: check ? 'check' : 'run', code, logs: outcome.logs, value: outcome.value, error: outcome.error,
          markup: outcome.markup, typescript: outcome.report, tests, attemptId })
        if (check && outcome.error && !session) notifyPracticeError(toastId, outcome.error)
        if (tests && !session) {
          const typesOnly = intent === 'types' || !typed.runtime
          notifyPracticeResult({
            id: toastId, cases: typesOnly ? typedCases : cases, results: typesOnly ? tests.slice(0, typedCases.length) : tests,
            controller, taskId: draftKey, attemptId, code, manualRequired: !!manual,
            successTitle: typesOnly ? 'Проверка типов пройдена' : undefined,
          })
        }
        return
      }
      if (source && playground) {
        const tests = await runPlaygroundChecks(playground.checks, source, run.signal)
        if (tests[0]) tests[0].draftRevision = draft?.revision ?? null
        if (!run.signal.aborted) reportChecks(tests, [])
        return
      }
      if (!js) return
      const reply = await runCode(prepareExecution(js, code, check), run.signal)
      if (run.signal.aborted) return
      if ('error' in reply) {
        reportError(reply.error)
        return
      }
      const first = reply.results[0]
      if (!check) {
        setOutput({ kind: 'run', code, logs: first?.logs ?? [], value: first?.value, error: first?.error })
        return
      }
      if (reply.results.length !== cases.length) {
        reportError({ kind: 'checker', message: 'The checker returned an incomplete set of results.' })
        return
      }
      const internal = reply.results.find(({ error }) => error?.kind === 'checker' || error?.kind === 'platform')?.error
      if (internal) { reportError(internal); return }
      const tests = reply.results.map((result) => ({
        passed: result.passed, actual: result.value, error: result.error, mutated: result.mutated, aliased: result.aliased,
        promiseMismatch: result.promiseMismatch,
      }))
      reportChecks(tests, reply.results.flatMap((result) => result.logs).slice(0, 40))
    } catch (error) {
      if (!run.signal.aborted) reportError({ kind: source ? 'environment' : 'checker', message: error instanceof Error ? error.message : 'The checker could not prepare this exercise.' })
    } finally {
      active.current = undefined
      if (!run.signal.aborted) setOperation(undefined)
    }
  }

  async function copyPrompt() {
    const prompt = createPracticePrompt({
      topic: lesson?.title ?? findModule(task.moduleId)?.title ?? 'Практика', title: task.title,
      description: task.description, criteria: [...task.criteria, ...(manual ?? [])], code, files: editorFiles, typescript: typeReport,
      cases: checks.flatMap((result, index) => {
        const fixture = cases[index]
        return fixture ? [{ inputs: [fixture.label, inputsText(fixture)].filter(Boolean).join('\n'), expected: formatExpected(fixture), result }] : []
      }),
      errors: [output?.error, previewFeedback.error].flatMap((error) => error ? [error] : []), logs: output?.logs ?? [],
      runValue: output?.value,
      note: checks.length && checkMatchesDraft !== true ? 'Эти результаты могут относиться к предыдущей версии кода.' : undefined,
    })
    try {
      await navigator.clipboard.writeText(prompt)
      setCopyStatus('Запрос скопирован.')
    } catch {
      setCopyStatus('Не удалось скопировать запрос. Проверьте доступ к буферу обмена.')
    }
  }

  function editedSource(value: string, name = fileName) {
    return files ? serializePlaygroundFiles({ ...files, [name]: value }) : value
  }

  function edit(value: string, name?: string) {
    setOversized(false)
    if (manualCriteria.length) setManualCriteria([])
    saveDraft(editedSource(value, name))
  }

  function saveDraft(value: string) {
    if (session) session.onEdit(value)
    else controller.edit(draftKey, value)
  }

  async function formatFile() {
    if (!editor.current || active.current || formattingFile.current) return
    formattingFile.current = true
    setFormatting(true)
    setCopyStatus('')
    try {
      await editor.current.format()
    } catch {
      setCopyStatus('Не удалось отформатировать файл.')
    } finally {
      formattingFile.current = false
      setFormatting(false)
    }
  }

  function submitSolution() {
    if (!session) return
    if (auto) void execute(true, !!typed && !typed.runtime, true)
    else session.onSubmit({ source: code })
  }

  function acceptsEdit(value: string, name: string) {
    if (editedSource(value, name).length > maxSourceLength) return false
    return !typed || !editorFiles || editorFiles.reduce((total, file) =>
      total + (file.fileName === name ? value.length : file.value.length), 0) <= typescriptSourceLimit
  }

  function changeFont(next: number) {
    setFontSize(next)
    try { window.localStorage.setItem(fontKey, String(next)) } catch { /* The new font still applies. */ }
  }

  const conflict = !session && isDraftConflict(receipt)
  const saveLabel = session ? 'Черновик этой сессии' : cacheError ? 'Браузер не смог сохранить локальную копию.'
    : conflict ? 'Есть две версии черновика.'
    : !draft ? 'Черновик пока пуст.'
    : controller.cloud && !receipt?.pending ? 'Сохранено в облаке'
    : controller.cloud && sync === 'saved' ? syncLabels.pending : syncLabels[sync]
  const checks = output?.kind === 'check' ? output.tests ?? [] : latestCheck?.results ?? []
  const typeReport = output ? output.typescript : latestCheck?.results[0]?.typescript
  const runtimeResults = output?.kind === 'run' ? [] : checks.slice(typedCases.length)
  const historicalRevision = latestCheck?.results[0]?.draftRevision
  const checkedSource = output?.kind === 'check' ? output.code : latestCheck?.source
  let checkMatchesDraft: boolean | undefined
  if (checkedSource !== undefined) {
    checkMatchesDraft = checkedSource === code || !!(fileStarter && files
      && serializePlaygroundFiles(readPlaygroundFiles(checkedSource, fileStarter, typed?.entryFile)) === serializePlaygroundFiles(files))
  } else if (historicalRevision !== undefined) {
    checkMatchesDraft = historicalRevision === (draft?.revision ?? null)
  }
  const staleResult = checkMatchesDraft === false || (output?.kind === 'run' && output.code !== code)
  const autoConfirmed = checkMatchesDraft === true && cases.length > 0 && checks.length === cases.length && checks.every((result) => result.passed)
  const nextAfterCheck = !session && sequence && (!manual || manuallyChecked) && !staleResult ? next : undefined
  const editorBusy = busy || formatting
  const language = task.kind === 'analysis' ? task.starter?.language ?? task.solution?.language ?? 'plaintext' : 'javascript'

  return <div className={`page-stack practice-workspace${playground ? ' practice-playground' : ''}`}>
    {!session && <><nav className="lesson-crumbs" aria-label="Хлебные крошки">
      <Link to={catalog}>Практика</Link>
      {!interview && lesson && <><ChevronRight size={15} aria-hidden="true" /><Link to={`${paths.lesson(task.moduleId, task.lessonId)}#practice`}>К уроку</Link></>}
    </nav>
    <PageHeader title={task.title} description={`${difficultyLabels[task.difficulty]} · ${format.label}`} action={demo ? <DemoBadge /> : undefined} />
    {repeatOn ? <div className="surface article-panel personal-study">
      <h2>Повторное решение</h2>
      <p className="study-muted">Код этого повторения сохраняется отдельно. История открывается после новой попытки.</p>
      <Link className="text-link" to={paths.task(task.id)}>К обычному решению</Link>
    </div> : !demo && <div><Button variant="outline" asChild><Link to={paths.repeatTask(task.id)}>Решить заново</Link></Button></div>}
    <TaskNavigation sequence={sequence} next={next} solved={summary ? summary.automatic + summary.manual : 0} practiceSearch={practiceSearch} />
    {desktop && <fieldset className="theme-fieldset practice-mode">
      <legend>Режим работы</legend>
      <label><input type="radio" name="practice-mode" checked={!interview} onChange={() => changeMode(false)} /> Обучение</label>
      <label><input type="radio" name="practice-mode" checked={interview} onChange={() => changeMode(true)} /> Собеседование</label>
    </fieldset>}</>}
    {session && <h2 className="interview-task-title">{task.title}</h2>}
    <div className="practice-columns">
      <article className="surface article-panel task-article">
        <h2>Условие</h2><p><InlineCode text={task.description} /></p>
        {task.kind === 'analysis'
          ? task.starter && <><h2>Исходный фрагмент</h2><CodeBlock {...task.starter} /></>
          : !strict && <Examples cases={task.cases} />}
        <h2>Критерии проверки</h2>
        <ul>{task.criteria.map((item) => <li key={item}><InlineCode text={item} /></li>)}</ul>
        {js && !js.entry && <p className="inline-note">Входы уже заданы и могут быть переназначены. Автопроверка сравнивает <code>result</code> на всех наборах. Применение конкретной конструкции или алгоритма сверяйте с условием самостоятельно.</p>}
        {js?.preserveInputs && <p className="inline-note">Сохраните содержимое исходных массивов и объектов. Проверка сравнивает его до и после выполнения.</p>}
        {js?.comparison === 'json' && <p className="inline-note">Сравнивается содержимое JSON. Пробелы и порядок ключей объекта могут отличаться.</p>}
        {playground && <p className="inline-note">Предпросмотр обновляется при изменении HTML и CSS. Ссылки внутри страницы доступны, отправка форм и загрузка внешних ресурсов отключены.</p>}
        {!strict && !!playground?.checks.length && <details><summary>Что проверяется автоматически</summary>
          <ul>{playground.checks.map((rule) => <li key={rule.label}>{rule.label} · {rule.expected}</li>)}</ul>
        </details>}
        {playground?.fixture && <details><summary>Исходная разметка предпросмотра</summary><CodeBlock code={playground.fixture} language="xml" /></details>}
        {typed && <>
          <p className="inline-note">В файле <code>{typed.entryFile ?? 'solution.ts'}</code> должны быть доступны имена {typed.bindings.map((name, index) =>
            <span key={name}>{index > 0 && ', '}<code>{name}</code></span>)}. Можно оставить их без <code>export</code>.</p>
          {typed.instructions && <p className="inline-note">{typed.instructions}</p>}
          <p className="inline-note">Итоговую оценку даёт TypeScript {typescriptVersion} в строгом режиме. Параметры среды редактора могут отличаться. Директивы подавления диагностики недоступны.
            {typed.forbidAny && ' В этой задаче недоступен any.'}
            {typed.forbidAssertions === 'except-const' ? ' Из приведений доступно только as const.' :
              typed.forbidAssertions && ' Используйте сужение вместо утверждений типов.'}
            {typed.runtime && !typed.framework && ' QuickJS запускает один файл без импортов значений и браузерных API.'}
          </p>
          {typed.framework === 'react' && typed.runtime && <p className="inline-note">Доступны <code>react</code>, <code>react/jsx-runtime</code> и показанные локальные файлы.
            Предпросмотр показывает начальный рендер. События, эффекты и сетевые запросы не выполняются. Файл <code>styles.css</code> применяется без импорта.</p>}
          {typed.framework === 'redux' && typed.runtime && <p className="inline-note">Доступны <code>@reduxjs/toolkit</code> и показанные локальные файлы.
            Store создаётся заново при каждом запуске. Браузерные API и внешние запросы недоступны.</p>}
          {!strict && <details><summary>Что проверяется автоматически</summary><ul>{typed.checks.map(({ label }) => <li key={label}>{label}</li>)}</ul></details>}
          {!strict && !!runtimeCases.length && <Examples cases={runtimeCases} />}
        </>}
        {!auto && !playground && <p className="inline-note">Сверьте работу с критериями и подтвердите результат вручную.
          {(task.kind !== 'analysis' || task.moduleId === 'react') && ' Проверяйте работу событий и браузерных API в отдельном учебном проекте.'}
          {task.moduleId === 'redux-toolkit' && ' Сценарии с RTK Query, сетевыми запросами и отменой выполняйте в отдельном учебном проекте.'}
          {task.moduleId === 'testing' && ' Для запуска тестов используйте выбранный тестовый инструмент в учебном проекте.'}
        </p>}
        {!session && !interview && (!repeatOn || revealHistory) && <>
          {lesson && <Link className="text-link" to={paths.lesson(task.moduleId, task.lessonId)}>Связанная теория <ChevronRight size={16} aria-hidden="true" /></Link>}
          <div className="practice-actions">
            {hints.length ? <Button variant="outline" aria-expanded={hint} onClick={() => setHint(!hint)}>Подсказка</Button> : null}
            {solution === 'hidden' && <Button variant="outline" onClick={() => setSolution('confirm')}>Показать решение и разбор</Button>}
          </div>
          {hint && <ul>{hints.slice(0, 2).map((line) => <li key={line}><InlineCode text={line} /></li>)}</ul>}
          {solution === 'confirm' && <div className="practice-confirm">
            <p>Открыть эталонное решение?</p>
            <div className="practice-actions">
              <Button onClick={() => setSolution('visible')}>Открыть решение</Button>
              <Button variant="ghost" onClick={() => setSolution('hidden')}>Отмена</Button>
            </div>
          </div>}
          {solution === 'visible' && <section aria-label="Эталонное решение">
            <h2>Эталонное решение</h2>
            {task.kind === 'analysis' ? task.solution && <CodeBlock {...task.solution} /> : <CodeBlock code={task.solution} />}
            <p><InlineCode text={task.explanation} /></p>
            <Button variant="ghost" onClick={() => setSolution('hidden')}>Скрыть решение</Button>
          </section>}
        </>}
      </article>
      <section className="surface practice-editor-panel" aria-label={desktop ? 'Рабочая область' : 'Сохранённое решение'}>
        <header className="practice-editor-header">
          <div><h2>{desktop ? fileStarter ? 'Файлы решения' : format.fileName : 'Сохранённое решение'}</h2><p className="study-muted" role="status">{saveLabel}</p></div>
          {desktop && <label>Шрифт <select aria-label="Размер шрифта редактора" value={fontSize} onChange={(event) => changeFont(Number(event.target.value))}>
            {[12, 14, 16, 18, 20].map((size) => <option key={size}>{size}</option>)}
          </select></label>}
        </header>
        {conflict && <div className="practice-conflict">
          <p>На другом устройстве сохранена другая версия. Ваш черновик доступен в редакторе или ниже.</p>
          <details><summary>Облачная версия</summary>{receipt?.saved
            ? fileStarter ? <SavedFiles files={readPlaygroundFiles(receipt.saved.code, fileStarter, typed?.entryFile)} /> : <CodeBlock code={receipt.saved.code} language={language} />
            : <p>Облачная копия удалена.</p>}</details>
          <div className="practice-actions">
            <Button variant="outline" onClick={() => controller.resolve(draftKey, true)}>Сохранить мою версию</Button>
            <Button variant="ghost" onClick={() => controller.resolve(draftKey, false)}>Использовать облачную версию</Button>
          </div>
        </div>}
        {desktop ? <>
          {editorFiles && <div className="practice-file-tabs" role="group" aria-label="Файлы редактора">
            {editorFiles.map((file) => <Button key={file.fileName} variant={file.fileName === fileName ? 'outline' : 'ghost'}
              aria-pressed={file.fileName === fileName} onClick={() => setFileName(file.fileName)}>{file.fileName}</Button>)}
          </div>}
          <Suspense fallback={<p className="practice-placeholder" role="status">Загружаем редактор…</p>}>
            <PracticeEditor ref={editor} value={editorFile?.value ?? code} fileName={fileName} language={editorFile?.language ?? format.language} files={editorFiles}
              theme={theme} fontSize={fontSize} interview={interview} typedExercise={!!typed} framework={typed?.framework} onFileSelect={setFileName}
              readOnly={submitting}
              inputs={js ? Object.keys(js.cases[0].inputs) : []}
              onEdit={edit}
              acceptsEdit={acceptsEdit}
              onSizeExceeded={() => setOversized(true)}
              onRun={canRun ? () => { void execute(false) } : undefined}
              onCheck={session ? submitSolution : auto ? () => { void execute(true, !!typed && !typed.runtime) } : undefined}
            />
          </Suspense>
          <div className="practice-editor-actions">
            {canRun && <Button variant="outline" disabled={editorBusy} onClick={() => { void execute(false) }}><Play size={16} aria-hidden="true" />{playground ? 'Обновить предпросмотр' : typed?.framework && output ? 'Перезапустить пример' : 'Запустить пример'}</Button>}
            {busy && (session || typed?.framework) && <Button variant="outline" onClick={stop}><Square size={16} aria-hidden="true" />Остановить</Button>}
            {typed?.framework && output && <Button variant="ghost" disabled={busy} onClick={() => { setOutput(undefined); setStopped(false); setPreviewFeedback({}) }}>Сбросить результат запуска</Button>}
            {typed && !strict && <Button variant={typed.runtime || session ? 'outline' : 'default'} disabled={editorBusy} onClick={() => { void execute(true, true) }}>Проверить типы</Button>}
            {auto && (!typed || typed.runtime) && !strict && <Button variant={session ? 'outline' : 'default'} disabled={editorBusy} onClick={() => { void execute(true) }}><CircleCheck size={16} aria-hidden="true" />Проверить решение</Button>}
            {session && <Button disabled={editorBusy} onClick={submitSolution}>{strict ? 'Отправить и продолжить' : 'Отправить решение'}</Button>}
            {fileStarter && <Button variant="outline" disabled={editorBusy} onClick={() => { void formatFile() }}>
              {formatting ? 'Форматируем файл…' : 'Форматировать файл'}
            </Button>}
            {!session && !auto && !playground && <Button disabled={manuallyChecked} onClick={() => controller.addAttempt(task.id, 'manual', [], { repeatOn, source: code })}>
              {manuallyChecked ? 'Подтверждено вручную' : 'Подтвердить ручную проверку'}
            </Button>}
            <Button variant="ghost" disabled={submitting || formatting || code === starter} onClick={() => setReset(true)}><RotateCcw size={16} aria-hidden="true" />Сбросить решение</Button>
            {!session && sync === 'error' && <Button variant="outline" onClick={() => { void controller.sync() }}>Повторить сохранение</Button>}
            {!session && !interview && <Button variant="outline" onClick={() => { void copyPrompt() }}>Разобрать с ChatGPT</Button>}
          </div>
          {reset && <div className="practice-confirm practice-editor-actions">
            <p>Заменить текущий черновик начальным кодом?</p>
            <Button disabled={submitting || formatting} onClick={() => { setOversized(false); saveDraft(starter); setReset(false) }}>Вернуть начальный код</Button>
            <Button variant="ghost" onClick={() => setReset(false)}>Отмена</Button>
          </div>}
          {copyStatus && <p className="practice-message" role="status">{copyStatus}</p>}
          {oversized && <p className="practice-message auth-error" role="status">Черновик превышает лимит хранения. Последняя сохранённая версия осталась в редакторе.</p>}
        </> : <div className="practice-mobile-copy">
          <p className="inline-note">{typed?.renderChecks ? 'Редактор доступен на компьютере. Здесь можно посмотреть свой черновик и его статический рендер.' : 'Редактор и запуск доступны на компьютере. Здесь можно посмотреть свой черновик.'}</p>
          {draft || session?.code ? files ? <SavedFiles files={files} /> : <CodeBlock code={code} language={language} /> : <p className="study-muted">Сохранённого решения пока нет.</p>}
          {!strict && (draft || session?.code) && typed?.renderChecks && <Button variant="outline" onClick={() => { if (busy) stop(); else void execute(false) }}>
            {busy ? 'Остановить' : 'Показать статический предпросмотр'}
          </Button>}
        </div>}
      </section>
      {source && <PlaygroundPreview source={source} refresh={refresh} onFeedback={setPreviewFeedback} />}
      {reactPreview && <PlaygroundPreview source={reactPreview} refresh={refresh} onFeedback={setPreviewFeedback} staticReact />}
    </div>
    {strict && busy && <p role="status">Проверяем отправленное решение…</p>}
    {!strict && (auto || playground || history.length > 0) && <section className="surface article-panel practice-output" aria-labelledby="practice-output-heading">
      <header><h2 id="practice-output-heading">{typed && !typed.runtime ? 'Результаты проверки' : 'Консоль и результаты'}</h2>
        {output && !typed?.framework && (!typed || typed.runtime) && <Button variant="ghost" onClick={() => setOutput(undefined)}>Очистить консоль</Button>}
      </header>
      {busy && <p role="status">{typed ? 'Проверяем TypeScript…' : 'Выполняем код…'}</p>}
      {stopped && <p role="status">Запуск остановлен.</p>}
      {staleResult && <p className="study-muted">Результат относится к предыдущей версии черновика.</p>}
      {output?.error && (output.kind === 'check' ? <div className="practice-check-banner" data-outcome="error">
        <CircleX size={22} aria-hidden="true" /><div><strong>Проверка не завершена</strong><FormatError error={output.error} /></div>
      </div> : <FormatError error={output.error} />)}
      {output?.value !== undefined && <p>Результат запуска · <code>{output.value}</code></p>}
      {output?.logs.length ? <ol className="practice-console">{output.logs.map((line, index) => (
        <li key={index} data-level={line.level}><code>{line.level} · {line.text}</code></li>
      ))}</ol> : null}
      {previewFeedback.error && <FormatError error={previewFeedback.error} />}
      {!!previewFeedback.blocked && <p className="study-muted">Предпросмотр отключил внешние ресурсы или неподдерживаемые элементы и атрибуты.</p>}
      {typed && typeReport && <TypeScriptResults key={output?.attemptId ?? latestCheck?.id} report={typeReport}
        runtimeCases={runtimeCases} runtimeResults={runtimeResults} next={nextAfterCheck} manualRequired={!!manual} />}
      {auto && !typed && <CaseResults key={output?.attemptId ?? latestCheck?.id} cases={cases} results={checks}
        next={nextAfterCheck} saved={!session && output?.kind !== 'check'} manualRequired={!!manual} />}
      {!session && manual && <fieldset className="practice-manual">
        <legend>Ручная проверка</legend>
        {manual.map((criterion) => <label key={criterion}>
          <input type="checkbox" disabled={!desktop || manuallyChecked} checked={manuallyChecked || manualCriteria.includes(criterion)}
            onChange={(event) => setManualCriteria((items) => event.target.checked ? [...items, criterion] : items.filter((item) => item !== criterion))} />
          {criterion}
        </label>)}
        {desktop && <Button disabled={manuallyChecked || manualCriteria.length !== manual.length || (auto && !autoConfirmed)}
          onClick={() => controller.addAttempt(task.id, 'manual', [], { repeatOn, source: code })}>{manuallyChecked ? 'Подтверждено вручную' : 'Подтвердить ручную проверку'}</Button>}
        {auto && !manuallyChecked && !autoConfirmed && <p className="study-muted">Для подтверждения пройдите автопроверку текущего решения.</p>}
      </fieldset>}
      {!busy && !output && !history.length && (!playground || auto) && <p className="study-muted">Результаты появятся после проверки.</p>}
      {comparison && <details className="practice-history"><summary>Сравнить результаты</summary>
        <dl className="case-values">{comparison.map((attempt, index) => <div key={attempt.id}>
          <dt>{index ? 'Последнее повторение' : 'Предыдущая попытка'}</dt>
          <dd>{attempt.mode === 'manual' ? 'Подтверждено вручную'
            : `Пройдено ${attempt.results.filter(({ passed }) => passed).length} из ${attempt.results.length}`}
            {' · '}{new Date(attempt.at).toLocaleString('ru-RU')}</dd>
        </div>)}</dl>
      </details>}
      {revealHistory && !!history.length && <details className="practice-history"><summary>История попыток · {history.length}</summary>
        {repeatOn && !interview && ordinaryDraft && <details><summary>Предыдущий обычный черновик</summary>
          {fileStarter ? <SavedFiles files={readPlaygroundFiles((ordinaryDraft.pending ?? ordinaryDraft.saved)?.code, fileStarter, typed?.entryFile)} />
            : <CodeBlock code={(ordinaryDraft.pending ?? ordinaryDraft.saved)?.code ?? ''} language={language} />}
        </details>}
        <ol>{history.map((attempt) => <li key={attempt.id}>
          <time dateTime={attempt.at}>{new Date(attempt.at).toLocaleString('ru-RU')}</time>
          {attempt.repeatOn && ' · Повторное решение'}
          {' · '}{attempt.mode === 'manual' ? 'Подтверждено вручную' : passedAll(attempt) ? 'Все тесты пройдены'
            : attempt.results.some((result) => result.skipped) ? 'Типы проверены · выполнение пропущено'
            : `Пройдено ${attempt.results.filter((result) => result.passed).length} из ${attempt.results.length}`}
          {attempt.mode === 'auto' && <details><summary>Подробности</summary>{attempt.results[0]?.typescript
            ? <TypeScriptResults report={attempt.results[0].typescript} runtimeCases={runtimeCases} runtimeResults={attempt.results.slice(typedCases.length)} archived manualRequired={!!manual} />
            : <CaseResults cases={cases} results={attempt.results} archived manualRequired={!!manual} />}</details>}
          {!interview && <AttemptSource attempt={attempt} fileStarter={fileStarter} entryFile={typed?.entryFile} language={language} />}
        </li>)}</ol>
      </details>}
    </section>}
  </div>
}
