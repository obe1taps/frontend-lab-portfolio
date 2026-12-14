import { expect, it } from 'vitest'
import { populatePreview, previewAttribute, previewDocument, previewSandbox, withPreview } from './frame'

it('собирает разметку в отдельном документе и убирает активные элементы и ссылки на ресурсы', () => {
  const preview = document.implementation.createHTMLDocument()
  const input = [
    '<script>document.title = "other"</script><meta name="description" content="x"><iframe></iframe>',
    '<a href="/catalog" ping="/telemetry">Открыть</a><img src="/cup.png" onload="document.title = 1" alt="Кружка">',
    '<form action="/save"><label>Имя<input name="name" required></label></form>',
    '<div data-preview-src="fake" data-test="ok">Пример</div>',
  ].join('')
  expect(populatePreview(preview, { html: input, css: 'body { padding: 6px }' })).toBeGreaterThan(0)
  expect(preview.querySelector('script, iframe, meta, [onload], [ping], [action], [src]')).toBeNull()
  const link = preview.querySelector('a')!
  expect(link.getAttribute('href')).toBe('#')
  expect(previewAttribute(link, 'href')).toBe('/catalog')
  expect(preview.querySelector('img')?.alt).toBe('Кружка')
  expect(preview.querySelector('input')?.labels?.[0]?.textContent).toBe('Имя')
  expect(preview.querySelector('div')?.dataset).toMatchObject({ test: 'ok' })
  expect(preview.querySelector('div')?.getAttribute('data-preview-src')).toBeNull()
  expect(document.body.contains(link)).toBe(false)
})

it('заменяет содержимое честного предпросмотра и проверяет бюджет ресурсов', () => {
  const preview = document.implementation.createHTMLDocument()
  populatePreview(preview, { html: '<p>Было</p>', css: 'p { color: red }' })
  populatePreview(preview, { html: '<main>Стало</main>', css: 'main { color: blue }' })
  expect(preview.body.textContent).toBe('Стало')
  expect(preview.head.querySelectorAll('style')).toHaveLength(1)
  expect(() => populatePreview(preview, { html: '<p></p>'.repeat(801), css: '' })).toThrow(/node limit/)
  expect(() => populatePreview(preview, { html: 'x'.repeat(60_001), css: '' })).toThrow(/size limit/)
  expect(previewSandbox).toBe('allow-same-origin')
  expect(previewDocument).toContain("script-src 'none'")
  expect(previewDocument).toContain("form-action 'none'")
})

it('удаляет технический iframe при отмене автопроверки', async () => {
  const controller = new AbortController()
  const run = withPreview({ html: '<p>Тест</p>', css: '' }, 390, controller.signal, () => 'ok')
  expect(document.querySelector('iframe[title="Проверка предпросмотра"]')).not.toBeNull()
  controller.abort()
  await expect(run).rejects.toMatchObject({ name: 'AbortError' })
  expect(document.querySelector('iframe[title="Проверка предпросмотра"]')).toBeNull()
})
