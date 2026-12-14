import { describe, expect, it } from 'vitest'
import { searchMaterials } from './model'

describe('Поиск материалов', () => {
  it.each([
    ['делегирование', '/learn/javascript-advanced/dom-events'],
    ['встроенная валидация', '/learn/html/forms'],
    ['блочная модель', '/learn/css/box-sizing'],
    ['keyof', '/learn/typescript/generics-utilities'],
    ['reconciliation', '/learn/react/memo-render'],
    ['RTK Query', '/learn/redux-toolkit/rtk-query'],
    ['CORS', '/learn/web-tools/access-security'],
    ['rebase', '/learn/git-tools/branches-conflicts'],
    ['Playwright', '/learn/testing/playwright'],
    ['STAR', '/learn/interview/projects-behavior'],
  ])('находит опубликованный материал по запросу %s', (query, route) => {
    expect(searchMaterials(query).map(({ href }) => href)).toContain(route)
  })
  it.each(['переменная', 'CoNsT', 'variable'])('находит урок по запросу %s', (query) => {
    expect(searchMaterials(query).map(({ href }) => href)).toContain('/learn/javascript-basics/variables')
  })
  it.each(['массив', 'array'])('находит тему о массивах по запросу %s', (query) => {
    expect(searchMaterials(query)).toEqual(expect.arrayContaining([
      expect.objectContaining({ href: '/learn/javascript-basics/arrays', detail: expect.stringContaining('упорядоченные данные') }),
    ]))
  })
  it('учитывает заголовки модулей, методы, фрагменты теории и названия заданий', () => {
    expect(searchMaterials('JavaScript — основы')[0]?.href).toBe('/learn/javascript-basics')
    expect(searchMaterials('findIndex')[0]?.href).toBe('/learn/javascript-basics/find')
    expect(searchMaterials('временной мертвой зоне').map(({ href }) => href)).toContain('/learn/javascript-basics/variables')
    expect(searchMaterials('сумма заказа с доставкой')[0]?.href).toBe('/practice/order-total')
  })
  it('возвращает пустой список для пустого или неизвестного запроса', () => {
    expect(searchMaterials('  ')).toEqual([])
    expect(searchMaterials('zzzyx')).toEqual([])
  })
})
