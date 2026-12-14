import ts from 'typescript'
import { frameworkModules } from './framework-libs'
import { frameworkFile, frameworkProgram, localModule, supportsRuntimeImport } from './framework-program'
import { libraries } from './libs'
import { runtimeDeclarations, typescriptSourceLimit, type TypeScriptIssue, type TypeScriptReply, type TypeScriptRequest } from './protocol'

const contractPrefix = '/__check-'
const aliasPrefix = '__frontendLab_'
const hasContractPath = (path: string) => path.startsWith(contractPrefix)
const options: ts.CompilerOptions = {
  lib: ['lib.es2022.d.ts'],
  types: [],
  strict: true,
  skipLibCheck: true,
  noUncheckedSideEffectImports: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.CommonJS,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  newLine: ts.NewLineKind.LineFeed,
  noEmitOnError: true,
}

function pathExtension(path: string) {
  if (path.endsWith('.d.ts')) return ts.Extension.Dts
  if (path.endsWith('.tsx')) return ts.Extension.Tsx
  if (path.endsWith('.jsx')) return ts.Extension.Jsx
  return ts.Extension.Ts
}

const contracts = `
type IsAny<T> = 0 extends (1 & T) ? true : false;
type Equal<A, B> = IsAny<A> extends true ? false : IsAny<B> extends true ? false
  : (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2)
    ? (<T>() => T extends B ? 1 : 2) extends (<T>() => T extends A ? 1 : 2) ? true : false
    : false;
type Assert<T extends true> = T;
`

function issue(code: number | string, message: string, file?: ts.SourceFile, start?: number): TypeScriptIssue {
  if (!file || start === undefined) return { code, message }
  const position = file.getLineAndCharacterOfPosition(start)
  return {
    code, message, file: hasContractPath(file.fileName) ? 'Контракт' : file.fileName.slice(1),
    line: position.line + 1, column: position.character + 1,
  }
}

function violations(source: ts.SourceFile, request: TypeScriptRequest) {
  const diagnostics: TypeScriptIssue[] = []
  const comments = new Set<number>()
  const commentDirective = /^\/\/[ \t]*@ts-(?:ignore|expect-error|nocheck)\b|^\/\*+[ \t]*@ts-(?:ignore|expect-error|nocheck)\b/m
  const add = (code: string, message: string, start: number) => diagnostics.push(issue(code, message, source, start))
  function visit(node: ts.Node) {
    for (const comment of [
      ...ts.getLeadingCommentRanges(source.text, node.getFullStart()) ?? [],
      ...ts.getTrailingCommentRanges(source.text, node.getEnd()) ?? [],
    ]) {
      if (comments.has(comment.pos)) continue
      comments.add(comment.pos)
      if (commentDirective.test(source.text.slice(comment.pos, comment.end))) {
        add('FL1001', 'Compiler diagnostic directives are disabled in checked solutions.', comment.pos)
      }
    }
    if (request.forbidAny && node.kind === ts.SyntaxKind.AnyKeyword) {
      add('FL1002', 'The any type is excluded by this exercise.', node.getStart(source))
    }
    if (request.forbidAssertions && (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node) || ts.isNonNullExpression(node))) {
      const constAssertion = ts.isAsExpression(node) && ts.isTypeReferenceNode(node.type)
        && ts.isIdentifier(node.type.typeName) && node.type.typeName.text === 'const'
      if (request.forbidAssertions !== 'except-const' || !constAssertion) {
        add('FL1003', 'Type assertions are excluded by this exercise.', node.getStart(source))
      }
    }
    const dynamicImport = ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
    const declaration = ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly
      || ts.isExportDeclaration(node) && !!node.moduleSpecifier && !node.isTypeOnly
    const specifier = declaration && (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) ? node.moduleSpecifier : undefined
    const supported = request.framework && specifier && ts.isStringLiteral(specifier) && supportsRuntimeImport(request.framework, specifier.text)
    const typeOnlyClause = ts.isImportDeclaration(node) && !node.importClause?.name && node.importClause?.namedBindings
      && ts.isNamedImports(node.importClause.namedBindings) && node.importClause.namedBindings.elements.every((item) => item.isTypeOnly)
    if (request.emit && (dynamicImport || ts.isImportEqualsDeclaration(node)
      || declaration && (!request.framework || !supported && !typeOnlyClause))) {
      add('FL1004', 'Runtime imports are unavailable in this exercise.', node.getStart(source))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return diagnostics
}

export function compileTypeScript(request: TypeScriptRequest, additionalLibraries?: ReadonlyMap<string, string>): TypeScriptReply {
  const items = Object.entries(request.files)
  const bindings = request.bindings
  const framework = request.framework
  const entryFile = framework ? request.entryFile ?? 'solution.tsx' : 'solution.ts'
  const entry = '/' + entryFile
  const validFile = framework ? frameworkFile : /^[a-z][a-z0-9-]*\.ts$/
  if (items.length > (framework ? 8 : 4) || !Object.hasOwn(request.files, entryFile)
    || items.some(([name]) => !validFile.test(name))
    || new Set(items.map(([name]) => name.replace(/\.[^.]+$/, ''))).size !== items.length
    || items.reduce((total, [, source]) => total + source.length, 0) > typescriptSourceLimit
    || request.emit && !framework && items.length !== 1 || bindings.some((name) => !/^[a-zA-Z_$][\w$]*$/.test(name))) {
    return { error: { kind: 'platform', message: 'Invalid TypeScript project files or exercise configuration.' } }
  }
  const projectOptions: ts.CompilerOptions = framework ? {
    ...options, outDir: '/out', rootDir: '/', jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, allowJs: true, checkJs: true,
    lib: [...(options.lib ?? []), 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  } : options
  const userFiles = new Map(items.map(([name, value]) => [`/${name}`, value]))
  const content = new Map([...libraries, ...(additionalLibraries ?? []), ...userFiles])
  if (!framework) content.set('/runtime.d.ts', runtimeDeclarations)
  const aliases = bindings.map((binding) => `${binding} as ${aliasPrefix}${binding}`)
  content.set(entry, `${userFiles.get(entry)}\nexport { ${aliases.join(', ')} };\n`)
  const testFiles = request.checks.map(({ source }, index) => {
    const path = `${contractPrefix}${index}.ts`
    const imports = bindings.map((binding) => `${aliasPrefix}${binding} as ${binding}`)
    content.set(path, `import { ${imports.join(', ')} } from './${entryFile.replace(/\.[^.]+$/, '')}';\n${contracts}\n${source}\n`)
    return path
  })

  const emitted = new Map<string, string>()
  const host: ts.CompilerHost = {
    getSourceFile(name, target) {
      const text = content.get(name)
      return text === undefined ? undefined : ts.createSourceFile(name, text, target, true)
    },
    getDefaultLibFileName: () => '/lib/lib.es2022.d.ts',
    getDefaultLibLocation: () => '/lib',
    writeFile: (path, text) => { emitted.set(path, text) },
    getCurrentDirectory: () => '/',
    getCanonicalFileName: (name) => name,
    getNewLine: () => '\n',
    useCaseSensitiveFileNames: () => true,
    fileExists: (name) => content.has(name),
    readFile: (name) => content.get(name),
    resolveModuleNames(names, containingFile) {
      return names.map((name) => {
        const match = (framework ? localModule : /^\.\/([a-z][a-z0-9-]*)(?:\.ts)?$/).exec(name)
        const base = framework && containingFile.startsWith('/node_modules/')
          ? containingFile.slice(0, containingFile.lastIndexOf('/') + 1) : '/'
        const bare = framework && Object.hasOwn(frameworkModules, name) ? frameworkModules[name] : undefined
        const local = match ? `${base}${match[1]}` : base + 'index'
        const candidates = bare ? [bare] : match || framework && name === './'
          ? [local + '.ts', ...(framework ? ['.tsx', '.jsx', '.d.ts'].map((ext) => local + ext) : [])] : []
        const resolvedFileName = candidates.find((path) => content.has(path))
        return resolvedFileName ? { resolvedFileName, extension: pathExtension(resolvedFileName) } : undefined
      })
    },
  }

  const roots = [...userFiles.keys(), ...(framework ? [] : ['/runtime.d.ts']), ...testFiles]
  const program = ts.createProgram(roots, projectOptions, host)
  const all = ts.getPreEmitDiagnostics(program).filter(({ category }) => category === ts.DiagnosticCategory.Error)
  const convert = (item: ts.Diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(item.messageText, '\n').slice(0, 800)
    if (item.file?.fileName === entry && item.start !== undefined && item.start >= userFiles.get(entry)!.length) {
      return { code: item.code, message, file: entryFile }
    }
    return issue(item.code, message, item.file, item.start)
  }
  const diagnostics = all.filter(({ file }) => !file || !hasContractPath(file.fileName)).map(convert)
  for (const [path, text] of userFiles) {
    diagnostics.push(...violations(ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true), request))
  }
  const bounded = diagnostics.slice(0, 18)
  const checks = request.checks.map(({ label }, index) => {
    const issues = all.filter(({ file }) => file?.fileName === testFiles[index]).map(convert).slice(0, 4)
    return { label, passed: !bounded.length && !issues.length, issues }
  })
  const errorCount = diagnostics.length + all.filter(({ file }) => !!file && hasContractPath(file.fileName)).length
  const report = { diagnostics: bounded, contracts: checks, passed: !errorCount, errorCount }
  if (!request.emit || !report.passed) return { report }
  if (framework) {
    for (const path of userFiles.keys()) program.emit(program.getSourceFile(path))
    return { report, javascript: frameworkProgram(emitted, entryFile, framework) }
  }
  program.emit(program.getSourceFile(entry))
  const source = emitted.get('/solution.js')
  if (source === undefined) return { error: { kind: 'platform', message: 'The TypeScript compiler did not emit the solution.' } }
  return { report, javascript: `const __lab = (() => { const exports = {};\n${source}\nreturn exports; })();` }
}
