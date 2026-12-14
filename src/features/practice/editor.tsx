import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { editor, KeyCode, KeyMod, Uri } from 'monaco-editor/editor/editor.api.js'
import { javascriptDefaults, typescriptDefaults, JsxEmit, ModuleKind, ModuleResolutionKind, ScriptTarget } from 'monaco-editor/languages/features/typescript/register.js'
import { cssDefaults } from 'monaco-editor/languages/features/css/register.js'
import { htmlDefaults } from 'monaco-editor/languages/features/html/register.js'
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker'
import TypeScriptWorker from 'monaco-editor/language/typescript/ts.worker.js?worker'
import HtmlWorker from 'monaco-editor/language/html/html.worker.js?worker'
import CssWorker from 'monaco-editor/language/css/css.worker.js?worker'
import 'monaco-editor/languages/definitions/javascript/register.js'
import 'monaco-editor/languages/definitions/typescript/register.js'
import 'monaco-editor/languages/definitions/html/register.js'
import 'monaco-editor/languages/definitions/css/register.js'
import 'monaco-editor/languages/definitions/shell/register.js'
import 'monaco-editor/languages/definitions/yaml/register.js'
import 'monaco-editor/editor/browser/coreCommands.js'
// Register the services used by lazy editor contributions before the first editor is created.
import 'monaco-editor/editor/common/services/treeViewsDndService.js'
import 'monaco-editor/editor/contrib/codelens/browser/codeLensCache.js'
import 'monaco-editor/editor/contrib/find/browser/findController.js'
import 'monaco-editor/editor/contrib/format/browser/formatActions.js'
import 'monaco-editor/editor/contrib/suggest/browser/suggestController.js'
import 'monaco-editor/editor/contrib/snippet/browser/snippetController2.js'
import 'monaco-editor/editor/contrib/hover/browser/hoverContribution.js'
import 'monaco-editor/editor/contrib/parameterHints/browser/parameterHints.js'
import 'monaco-editor/editor/contrib/gotoError/browser/gotoError.js'
import 'monaco-editor/editor/contrib/gotoSymbol/browser/goToCommands.js'
import 'monaco-editor/editor/contrib/toggleTabFocusMode/browser/toggleTabFocusMode.js'
import { maxSourceLength } from '@/shared/lib/code-execution/protocol'
import { runtimeDeclarations, type FrameworkProfile } from '@/shared/lib/typescript-playground/protocol'

self.MonacoEnvironment = {
  getWorker(_moduleId, label) {
    if (label === 'html') return new HtmlWorker()
    if (label === 'css') return new CssWorker()
    return label === 'typescript' || label === 'javascript' ? new TypeScriptWorker() : new EditorWorker()
  },
}

typescriptDefaults.setCompilerOptions({
  ...typescriptDefaults.getCompilerOptions(), strict: true, noEmit: true,
  target: ScriptTarget.ESNext, jsx: JsxEmit.ReactJSX,
})
javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false })

interface EditorFile {
  value: string
  language: string
  fileName: string
}

export interface PracticeEditorProps extends EditorFile {
  ref?: Ref<PracticeEditorHandle>
  files?: readonly EditorFile[]
  inputs: readonly string[]
  theme: 'dark' | 'light'
  fontSize: number
  interview: boolean
  readOnly?: boolean
  typedExercise?: boolean
  framework?: FrameworkProfile
  onFileSelect?: (fileName: string) => void
  onEdit: (value: string, fileName?: string) => void
  acceptsEdit?: (value: string, fileName: string) => boolean
  onSizeExceeded?: () => void
  onRun?: () => void
  onCheck?: () => void
}

export interface PracticeEditorHandle {
  format: () => Promise<void>
}

function editorMode(interview: boolean): editor.IStandaloneEditorConstructionOptions {
  return {
    quickSuggestions: interview ? false : { other: true, comments: false, strings: false },
    suggestOnTriggerCharacters: !interview,
    snippetSuggestions: interview ? 'none' : 'inline',
    wordBasedSuggestions: interview ? 'off' : 'currentDocument',
    parameterHints: { enabled: !interview },
    inlineSuggest: { enabled: false },
    tabCompletion: 'off',
    inlayHints: { enabled: interview ? 'off' : 'on' },
  }
}

export default function PracticeEditor(props: PracticeEditorProps) {
  const container = useRef<HTMLDivElement>(null)
  const instance = useRef<editor.IStandaloneCodeEditor | undefined>(undefined)
  const callbacks = useRef(props)
  const changing = useRef(false)
  const models = useRef(new Map<string, editor.ITextModel>())
  const viewStates = useRef(new Map<string, editor.ICodeEditorViewState | null>())
  const { value, fontSize, theme, interview, readOnly = false, fileName, files, ref, typedExercise, framework } = props

  useImperativeHandle(ref, () => ({
    async format() {
      await instance.current?.getAction('editor.action.formatDocument')?.run()
    },
  }), [])

  useEffect(() => { callbacks.current = props }, [props])

  useEffect(() => {
    if (!container.current) return
    const initial = callbacks.current
    const modelsByFile = models.current
    const fileStates = viewStates.current
    const subscriptions = (initial.files ?? [initial]).map((file) => {
      const model = editor.createModel(file.value, file.language, Uri.parse(`file:///practice/${file.fileName}`))
      modelsByFile.set(file.fileName, model)
      return model.onDidChangeContent(() => {
        if (changing.current) return
        const current = callbacks.current
        const code = model.getValue()
        if (code.length > maxSourceLength || current.acceptsEdit?.(code, file.fileName) === false) {
          const last = current.files?.find((item) => item.fileName === file.fileName)?.value ?? current.value
          changing.current = true
          model.setValue(last)
          changing.current = false
          current.onSizeExceeded?.()
          return
        }
        current.onEdit(code, file.fileName)
      })
    })
    const declarations = initial.inputs.length ? javascriptDefaults.addExtraLib(
      initial.inputs.map((name) => `declare const ${name}: any;`).join('\n'), 'file:///practice/inputs.d.ts',
    ) : undefined
    const pane = editor.create(container.current, {
      model: modelsByFile.get(initial.fileName), theme: initial.theme === 'dark' ? 'vs-dark' : 'vs', fontSize: initial.fontSize, ...editorMode(initial.interview),
      ariaLabel: 'Редактор решения', automaticLayout: true, minimap: { enabled: false }, readOnly: initial.readOnly ?? false,
      lineNumbers: 'on', autoIndent: 'full', autoClosingBrackets: 'always', autoClosingQuotes: 'always',
      tabSize: 2, insertSpaces: true, scrollBeyondLastLine: false, renderWhitespace: 'selection',
      padding: { top: 12, bottom: 12 }, fixedOverflowWidgets: true,
    })
    instance.current = pane
    const opener = editor.registerEditorOpener({
      openCodeEditor(source, resource, selection) {
        if (source !== pane || !callbacks.current.onFileSelect) return false
        const file = [...modelsByFile].find(([, candidate]) => candidate.uri.toString() === resource.toString())
        if (!file) return false
        const [name, model] = file
        if (pane.getModel() !== model) {
          fileStates.set(callbacks.current.fileName, pane.saveViewState())
          pane.setModel(model)
          callbacks.current.onFileSelect(name)
        }
        if (selection && 'startLineNumber' in selection) {
          pane.setSelection(selection)
          pane.revealRangeInCenter(selection)
        } else if (selection) {
          pane.setPosition(selection)
          pane.revealPositionInCenter(selection)
        }
        pane.focus()
        return true
      },
    })
    pane.addAction({ id: 'practice-run', label: 'Запустить пример', keybindings: [KeyMod.CtrlCmd | KeyCode.Enter], run: () => callbacks.current.onRun?.() })
    pane.addAction({ id: 'practice-check', label: 'Проверить решение', keybindings: [KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Enter], run: () => callbacks.current.onCheck?.() })
    return () => {
      subscriptions.forEach((subscription) => subscription.dispose())
      opener.dispose()
      pane.dispose()
      modelsByFile.forEach((model) => model.dispose())
      modelsByFile.clear()
      fileStates.clear()
      declarations?.dispose()
      instance.current = undefined
    }
  }, [])

  useEffect(() => {
    const pane = instance.current
    if (!pane) return
    changing.current = true
    for (const file of files ?? [{ fileName, value }]) {
      const model = models.current.get(file.fileName)
      if (model && model.getValue() !== file.value) model.setValue(file.value)
    }
    changing.current = false
    const selected = models.current.get(fileName)
    const previous = pane.getModel()
    if (selected && selected !== previous) {
      if (previous) viewStates.current.set(previous.uri.path.split('/').at(-1)!, pane.saveViewState())
      pane.setModel(selected)
      const restored = viewStates.current.get(fileName)
      if (restored) pane.restoreViewState(restored)
    }
  }, [fileName, files, value])

  useEffect(() => {
    if (!typedExercise) return
    const current = typescriptDefaults.getCompilerOptions()
    // Monaco's enum declaration omits ES2022 (9); its TypeScript 5.9 worker supports it.
    typescriptDefaults.setCompilerOptions({
      strict: true, noEmit: true, target: 9 as ScriptTarget, lib: ['lib.es2022.d.ts'], types: [],
      skipLibCheck: true, noUncheckedSideEffectImports: true, module: ModuleKind.CommonJS, moduleResolution: ModuleResolutionKind.NodeJs,
      ...(framework ? { jsx: JsxEmit.ReactJSX, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'], esModuleInterop: true } : {}),
    })
    const declarations: { dispose(): void }[] = []
    let disposed = false
    if (framework) {
      void import('@/shared/lib/typescript-playground/framework-libs').then(async ({ loadFrameworkLibraries, frameworkModules }) => {
        const sources = await loadFrameworkLibraries(framework)
        if (disposed) return
        for (const [path, source] of sources) {
          if (path.startsWith('/node_modules/')) declarations.push(typescriptDefaults.addExtraLib(source, `file://${path}`))
        }
        for (const [name, path] of Object.entries(frameworkModules)) {
          const prefix = `/node_modules/${name}/`
          if (!sources.has(path) || !path.startsWith(prefix) || path === prefix + 'index.d.ts') continue
          declarations.push(typescriptDefaults.addExtraLib(`export * from './${path.slice(prefix.length, -5)}';`, `file://${prefix}index.d.ts`))
        }
      }).catch(() => { /* The independent compiler reports unavailable declarations on check. */ })
    } else {
      declarations.push(typescriptDefaults.addExtraLib(runtimeDeclarations, 'file:///practice/runtime.d.ts'))
    }
    return () => {
      disposed = true
      declarations.forEach((item) => item.dispose())
      typescriptDefaults.setCompilerOptions(current)
    }
  }, [typedExercise, framework])

  useEffect(() => {
    instance.current?.updateOptions({ readOnly })
  }, [readOnly])

  useEffect(() => {
    editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs')
    instance.current?.updateOptions({ fontSize, ...editorMode(interview) })
    if (interview) {
      const js = javascriptDefaults.modeConfiguration
      const ts = typescriptDefaults.modeConfiguration
      const html = htmlDefaults.modeConfiguration
      const css = cssDefaults.modeConfiguration
      javascriptDefaults.setModeConfiguration({ ...js, completionItems: false })
      typescriptDefaults.setModeConfiguration({ ...ts, completionItems: false })
      htmlDefaults.setModeConfiguration({ ...html, completionItems: false })
      cssDefaults.setModeConfiguration({ ...css, completionItems: false })
      return () => {
        javascriptDefaults.setModeConfiguration(js)
        typescriptDefaults.setModeConfiguration(ts)
        htmlDefaults.setModeConfiguration(html)
        cssDefaults.setModeConfiguration(css)
      }
    }
  }, [theme, fontSize, interview])

  return <div className="practice-monaco" ref={container} />
}
