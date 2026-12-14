// @vitest-environment node
import { expect, it } from 'vitest'
import ts from 'typescript'
import { compileTypeScript } from './compiler'
import { typescriptSourceLimit, typescriptVersion, type TypeScriptRequest } from './protocol'

const request: TypeScriptRequest = {
  files: { 'solution.ts': 'interface Item { title: string }; const item: Item = { title: "Урок" };' },
  bindings: ['Item', 'item'],
  checks: [{
    label: 'Строковый заголовок',
    source: `const itemChecked: Item = item;
      // @ts-expect-error Заголовок требует строку
      const invalid: Item = { title: 1 };`,
  }],
  emit: false,
}

it('использует зафиксированный компилятор, виртуальные файлы и полноценные TS-диагностики', () => {
  expect(ts.version).toBe(typescriptVersion)
  expect(compileTypeScript(request)).toMatchObject({ report: { passed: true, diagnostics: [] } })
  const source = 'interface Item { title: string }; const item: Item = { title: 1 };'
  expect(compileTypeScript({ ...request, files: { 'solution.ts': source } })).toMatchObject({
    report: { passed: false, diagnostics: [expect.objectContaining({ code: 2322, file: 'solution.ts', line: 1, column: expect.any(Number) })] },
  })
  const badSyntax = compileTypeScript({ ...request, files: { 'solution.ts': 'const item = ;' } })
  expect(badSyntax).toMatchObject({ report: { passed: false, diagnostics: expect.arrayContaining([expect.objectContaining({ code: 1109 })]) } })
})

it('отклоняет внешние импорты и браузерные API и ограничивает размер исходника', () => {
  const source = 'import "./not-present"; import { readFile } from "node:fs"; const item = document.title; interface Item {}'
  expect(compileTypeScript({ ...request, files: { 'solution.ts': source } })).toMatchObject({
    report: { passed: false, diagnostics: expect.arrayContaining([expect.objectContaining({ code: 2307 }), expect.objectContaining({ code: 2584 })]) },
  })
  expect(compileTypeScript({ ...request, files: { 'solution.ts': 'x'.repeat(typescriptSourceLimit + 1) } })).toMatchObject({ error: { kind: 'platform' } })
  expect(compileTypeScript({ ...request, files: { ...request.files, '../file.ts': '' } })).toMatchObject({ error: { kind: 'platform' } })
})

it('обнаруживает подавление диагностики и явные запреты только в соответствующих заданиях', () => {
  const create = (source: string) => ({ ...request, files: { 'solution.ts': source } })
  const directive = create('// @ts-nocheck\ninterface Item { title: string }\nconst item: Item = { title: 1 }')
  expect(compileTypeScript(directive)).toMatchObject({
    report: { passed: false, diagnostics: expect.arrayContaining([expect.objectContaining({ code: 'FL1001' })]) },
  })
  expect(compileTypeScript(create('interface Item { title: string }; const item = { title: "x" } as Item; let sample: any'))).toMatchObject({
    report: { passed: true, diagnostics: [] },
  })
  expect(compileTypeScript({
    ...create('interface Item { title: string }; const item = { title: "x" } as Item; let sample: any'),
    forbidAssertions: true, forbidAny: true,
  })).toMatchObject({ report: { passed: false, diagnostics: expect.arrayContaining([
    expect.objectContaining({ code: 'FL1002' }), expect.objectContaining({ code: 'FL1003' }),
  ]) } })
})

it('проверяет Readonly, Omit и never через положительные и отрицательные контракты', () => {
  const files = { 'solution.ts': 'interface Entry { id: number; text: string }; type View = Readonly<Omit<Entry, "id">>' }
  const reply = compileTypeScript({
    files, bindings: ['View'], emit: false,
    checks: [{ label: 'Неизменяемое представление', source: `
      const item: View = { text: 'Текст' };
      type Missing = Assert<Equal<Extract<keyof View, 'id'>, never>>;
      // @ts-expect-error Readonly запрещает изменение поля
      item.text = 'Другой текст';
      // @ts-expect-error Исключённый id недоступен
      item.id;
    ` }],
  })
  expect(reply).toMatchObject({ report: { passed: true } })
})
