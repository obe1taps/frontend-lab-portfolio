import { previewAttribute } from '@/shared/lib/playground/frame'
import { cssExpansionChecks } from './playground-css-expansion'
import { htmlExpansionChecks } from './playground-html-expansion'
import { check, computed, description, exists, inputName, layout, markup, missing, near, px, rect, style, styles, text, type PlaygroundTask } from './playground-rules'

function colour(document: Document, value: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) return []
  context.fillStyle = value
  context.fillRect(0, 0, 1, 1)
  return [...context.getImageData(0, 0, 1, 1).data]
}

const panel = '<div class="panel"><article>Первый блок</article><article>Второй блок</article></div>'
const cards = '<div class="catalog"><article>Разметка</article><article>Стили</article><article>Практика</article><article>Проверка</article></div>'
const scope = '<div class="card">Первая карточка</div><div class="card">Вторая карточка</div><div class="promo"><div class="card">Промо</div></div>'

const playground: Readonly<Record<string, PlaygroundTask>> = {
  ...htmlExpansionChecks,
  ...cssExpansionChecks,
  'html-semantic-actions': markup([
    check('Ссылка с адресом и доступной подписью', 'Адрес и имя у ссылки', (doc) => {
      const link = [...doc.querySelectorAll('a[href]')].find((element) => previewAttribute(element, 'href')?.trim() && description(element))
      return [!!link, link ? description(link) : 'Подписанная ссылка не найдена']
    }),
    check('Нативная кнопка действия', 'Подписанная, активная кнопка', (doc) => {
      const button = [...doc.querySelectorAll<HTMLButtonElement>('button')].find((item) => !item.disabled && item.tabIndex >= 0 && description(item))
      return [!!button, button ? description(button) : 'Доступная кнопка не найдена']
    }),
  ], ['Клавиша Tab последовательно переводит фокус на ссылку и кнопку.']),
  'html-semantic-menu': markup([
    check('Навигация с адресуемой ссылкой', 'Ссылка внутри nav с адресом и подписью', (doc) => {
      const link = [...doc.querySelectorAll('nav a[href]')].find((item) => description(item))
      return [!!link, link ? description(link) : 'Подписанная ссылка не найдена']
    }),
    check('Главная область с заголовком курса и заголовком раздела', 'Непустые h1 и h2 внутри main', (doc) => {
      const main = doc.querySelector('main')
      const course = text(main?.querySelector('h1'))
      const section = text(main?.querySelector('h2'))
      return [!!course && !!section, `${course || 'нет h1'} · ${section || 'нет h2'}`]
    }),
  ]),
  'html-semantic-disclosure': markup([
    check('Раскрывающийся блок с подписью и закрытым состоянием', 'Закрытый details с подписанным summary', (doc) => {
      const details = doc.querySelector('details')
      const summary = details?.querySelector(':scope > summary')
      return [!!details && !!text(summary) && !details.open, details ? `${details.open ? 'Открыт' : 'Закрыт'}, подпись: ${text(summary) || 'пустая'}` : 'details не найден']
    }),
  ], ['Перейдите к подписи клавишей Tab и проверьте, что Enter раскрывает и закрывает справку.']),
  'html-media-location': markup([
    check('Подписанная ссылка ведёт к существующему фрагменту', 'Непустая подпись и фрагмент с соответствующим id', (doc) => {
      const links = [...doc.querySelectorAll('a[href]')]
      const match = links.find((link) => {
        const href = previewAttribute(link, 'href')
        if (!href?.startsWith('#') || !description(link)) return false
        try { return !!doc.getElementById(decodeURIComponent(href.slice(1))) } catch { return false }
      })
      return [!!match, match ? `${description(match)} → ${previewAttribute(match, 'href')}` : 'Ссылка с существующим фрагментом не найдена']
    }),
  ]),
  'html-media-product': markup([
    check('Текстовая альтернатива значимого фото', 'Элемент img с непустым alt', (doc) => {
      const images = [...doc.querySelectorAll('img')]
      const alt = images.map((image) => image.alt.trim()).find(Boolean)
      return [!!alt, alt || 'Непустой alt не найден']
    }),
    check('Размер файла указан атрибутами', '600 × 400', (doc) => {
      const image = doc.querySelector('img[alt]:not([alt=""])')
      const width = image?.getAttribute('width')
      const height = image?.getAttribute('height')
      return [Number(width) === 600 && Number(height) === 400, `${width ?? '—'} × ${height ?? '—'}`]
    }),
  ], ['Alt описывает прозрачную кружку и красную ручку.']),
  'html-media-caption': markup([
    exists('Видео с нативными элементами управления', 'video[controls]'),
    check('Русскоязычная дорожка и её подпись', 'track с русскими подписями, языком и непустой меткой', (doc) => {
      const track = [...doc.querySelectorAll<HTMLTrackElement>('video track')].find((item) =>
        /^(?:captions|subtitles)$/.test(item.kind) && /^ru(?:-|$)/i.test(item.srclang) && item.label.trim())
      return [!!track, track ? `${track.kind} · ${track.srclang} · ${track.label}` : 'Подходящая дорожка не найдена']
    }),
  ], ['Рядом с роликом предложена расшифровка или текстовый конспект.']),
  'html-list-procedure': markup([
    check('Упорядоченный список действий', 'Установите пакеты → запустите проект → откройте страницу', (doc) => {
      const list = [...doc.querySelectorAll('ol')].map((item) => [...item.querySelectorAll(':scope > li')].map(text))
      const match = list.find((items) => items.length === 3 && /установ.*пакет/i.test(items[0]!)
        && /запус[кт].*проект/i.test(items[1]!) && /откр.*страниц/i.test(items[2]!))
      return [!!match, (match ?? list[0])?.join(' → ') || 'ol не найден']
    }),
  ]),
  'html-table-stock': markup([
    exists('Подпись таблицы и заголовки столбцов', 'table:has(caption:not(:empty)):has(th[scope=col])'),
    check('Заголовки строк и числовые остатки складов', 'Северный — 12, Южный — 0', (doc) => {
      const rows = [...doc.querySelectorAll('table tr')].map((row) => ({
        name: text(row.querySelector('th[scope=row]')),
        cells: [...row.querySelectorAll('td')].map(text),
      })).filter((row) => row.name)
      return [
        rows.some((row) => /северн/i.test(row.name) && row.cells.includes('12'))
          && rows.some((row) => /южн/i.test(row.name) && row.cells.includes('0')),
        rows.map((row) => `${row.name}: ${row.cells.join(', ')}`).join(' · ') || 'Заголовки строк не найдены',
      ]
    }),
  ]),
  'html-form-order-count': markup([
    check('Поле quantity имеет связанную подпись', 'Элемент label связан с input и содержит подпись', (doc) => {
      const input = doc.querySelector<HTMLInputElement>('input[name=quantity]')
      const title = input && [...(input.labels ?? [])].map(text).filter(Boolean).join(' ')
      return [!!title, title || 'Связанный label не найден']
    }),
    check('Тип и ограничения поля', 'number · required · min 1 · max 8 · шаг 1', (doc) => {
      const input = doc.querySelector<HTMLInputElement>('input[name=quantity]')
      if (!input) return missing
      return [input.type === 'number' && input.required && Number(input.min) === 1 && Number(input.max) === 8
        && (input.step === '' || Number(input.step) === 1),
      `${input.type} · ${input.required ? 'required' : 'необязательное'} · min ${input.min || '—'} · max ${input.max || '—'} · шаг ${input.step || '1 по умолчанию'}`]
    }),
  ]),
  'html-form-delivery': markup([
    check('Радиокнопки объединены в одну именованную группу', 'Два radio с общим name, разными value и подписями', (doc) => {
      const radios = [...doc.querySelectorAll<HTMLInputElement>('input[type=radio]')]
      const [first, second] = radios
      const group = first?.closest('fieldset, [role=radiogroup]')
      const name = group && (text(group.querySelector(':scope > legend')) || group.getAttribute('aria-label')
        || group.getAttribute('aria-labelledby')?.split(/\s+/).map((id) => text(doc.getElementById(id))).filter(Boolean).join(' '))
      return [
        radios.length === 2 && !!first?.name && first.name === second?.name && first.value !== second.value
          && !!name && group === second.closest('fieldset, [role=radiogroup]') && radios.every(inputName),
        `Группа: ${name || 'не названа'} · ${radios.map((radio) => `${radio.name}/${radio.value} (${inputName(radio) || 'без подписи'})`).join(', ')}`,
      ]
    }),
  ]),
  'html-doc-unique-id': markup([
    check('У двух карточек общий класс и разные id', 'Два заголовка в карточках с общим классом и уникальными id', (doc) => {
      const elements = [...doc.querySelectorAll('[id][class]')].filter((item) => item.querySelector('h1,h2,h3,h4,h5,h6'))
      const unique = [...doc.querySelectorAll('[id]')].map((item) => item.id)
      const compatible = elements.some((left, index) => elements.slice(index + 1).some((right) =>
        !!left.id && !!right.id && left.id !== right.id && [...left.classList].some((name) => right.classList.contains(name))))
      return [compatible && new Set(unique).size === unique.length, elements.map((item) => `#${item.id} .${[...item.classList].join('.')}`).join(' · ') || 'Карточки с заголовками не найдены']
    }),
  ]),
  'css-selectors-direct': styles('<ul class="menu"><li>Верхний уровень<ul><li>Вложенный уровень</li></ul></li><li>Второй пункт</li></ul>', [
    check('Вертикальный отступ задан только верхним пунктам', 'У верхних пунктов есть внешний отступ, у вложенного — 0', (doc) => {
      const direct = [...doc.querySelectorAll('.menu > li')]
      const nested = doc.querySelector('.menu li li')!
      const margins = (element: Element) => [px(style(element).marginTop), px(style(element).marginBottom)]
      return [direct.every((element) => margins(element).some((value) => value > 0)) && margins(nested).every((value) => near(value, 0)),
        `Верхние: ${direct.map(margins).join(' · ')}; вложенный: ${margins(nested).join(', ')}`]
    }),
  ]),
  'css-cascade-card': styles('<div class="card"><p>Обычный текст</p><p class="notice">Важное внутри</p></div><p class="notice">Важное снаружи</p>', [
    check('Цвет зависит от контекста', 'Коричневый внутри, синий снаружи, нейтральный текст карточки', (doc) => {
      const inside = style(doc.querySelector('.card .notice')!).color
      const outside = style(doc.querySelector('body > .notice')!).color
      const neutral = style(doc.querySelector('.card > p')!).color
      const [r = 0, g = 0, b = 0] = colour(doc, inside)
      const [rr = 0, gg = 0, bb = 0] = colour(doc, outside)
      const channels = colour(doc, neutral).slice(0, 3)
      return [r > g + 25 && r > b + 25 && g + 16 >= b && bb > rr + 20 && bb > gg + 20
        && channels.length === 3 && Math.max(...channels) - Math.min(...channels) <= 30, `${inside} · ${outside} · ${neutral}`]
    }),
  ], ['Локальное правило точнее общего, !important не используется.']),
  'css-box-card-width': styles('<article class="card">Карточка с рамкой</article>', [
    layout('Ширина, рамка и внутренние отступы', '240px снаружи, 12px отступ, 1px рамка, 214px внутри', '.card', (root) => {
      const css = style(root)
      const width = rect(root).width
      const padding = [px(css.paddingLeft), px(css.paddingRight)]
      const borders = [px(css.borderLeftWidth), px(css.borderRightWidth)]
      const content = width - [...padding, ...borders].reduce((sum, n) => sum + n, 0)
      return [near(width, 240) && padding.every((n) => near(n, 12)) && borders.every((n) => Math.abs(n - 1) < 0.25) && near(content, 214),
        `${width}px · отступ ${padding.join('/')}px · рамка ${borders.join('/')}px · внутри ${content}px`]
    }),
  ]),
  'css-box-local-overflow': styles('<div class="layout" style="display:flex;gap:1rem"><aside style="flex:none">Меню</aside><section class="reader"><pre>const длинноеИмя = "Очень длинная строка примера, которая должна прокручиваться внутри блока кода, а не расширять всю страницу.";</pre></section></div>', [
    check('Длинный код прокручивается внутри примера', 'У pre есть прокрутка, документ помещается по ширине', (doc) => {
      const pre = doc.querySelector('pre')!
      const local = pre.scrollWidth > pre.clientWidth && /^(auto|scroll)$/.test(style(pre).overflowX)
      return [local && doc.documentElement.scrollWidth <= doc.documentElement.clientWidth + 1,
        `Код: ${pre.clientWidth}/${pre.scrollWidth}px, экран: ${doc.documentElement.clientWidth}/${doc.documentElement.scrollWidth}px`]
    }, 390),
  ]),
  'css-position-badge': styles('<article class="card" style="height:7rem;border:1px solid">Карточка<span class="badge">Новинка</span></article><article class="card" style="height:7rem;border:1px solid">Вторая<span class="badge">Новинка</span></article>', [
    check('Бейджи находятся справа вверху своих карточек', 'Абсолютное позиционирование от верхнего и правого края каждой карточки', (doc) => {
      const found = [...doc.querySelectorAll<HTMLElement>('.badge')].map((badge) => {
        const parent = badge.parentElement!
        const gap = [rect(badge).top - rect(parent).top, rect(parent).right - rect(badge).right]
        return { ok: style(badge).position === 'absolute' && badge.offsetParent === parent && gap.every((n) => n >= -1 && n <= 40), gap }
      })
      return [found.length === 2 && found.every(({ ok }) => ok), found.map(({ gap }) => gap.map(Math.round).join('/')).join(' · ')]
    }),
  ]),
  'css-position-sticky': styles(`<div class="list"><h2 class="heading">Список</h2>${Array.from({ length: 20 }, (_, index) => `<p>Пункт ${index + 1}</p>`).join('')}</div>`, [
    computed('Заголовок прилипает в потоке', '.heading', 'position', 'sticky'),
    check('Список прокручивается, заголовок остаётся наверху', 'Прокрутка списка, top и непрозрачный фон заголовка', (doc) => {
      const list = doc.querySelector('.list')!
      const heading = doc.querySelector('.heading')!
      const rule = style(heading)
      const opaque = colour(doc, rule.backgroundColor)[3] === 255
      return [list.scrollHeight > list.clientHeight && /^(auto|scroll)$/.test(style(list).overflowY) && rule.top !== 'auto' && opaque,
        `Список ${list.clientHeight}/${list.scrollHeight}px · top ${rule.top} · ${rule.backgroundColor}`]
    }),
  ]),
  'css-flex-toolbar': styles('<div class="toolbar"><div><button>Сохранить</button></div><div><button>Справка</button><p>Описание</p></div></div>', [
    computed('Панель использует Flexbox', '.toolbar', 'display', 'flex'),
    layout('Группы у противоположных краёв и выровнены по центру', 'Одна строка, равные вертикальные центры и группы по краям', '.toolbar', (root, [left, right]) => {
      if (!left || !right) return missing
      const bounds = rect(root)
      const vertical = (left.top + left.bottom - right.top - right.bottom) / 2
      return [near(vertical, 0) && near(left.left, bounds.left + px(style(root).paddingLeft)) && near(right.right, bounds.right - px(style(root).paddingRight)),
        `Разница центров ${Math.round(vertical)}px, отступы ${Math.round(left.left - bounds.left)} / ${Math.round(bounds.right - right.right)}px`]
    }),
  ]),
  'css-flex-tags': styles('<div class="tags"><button>Доступность</button><button>Вёрстка и стили</button><button>Типографика</button><button>Адаптивная сетка</button><button>Интерфейсы</button></div>', [
    computed('Список использует Flexbox', '.tags', 'display', 'flex'),
    layout('Перенос и зазор между тегами на узком экране', 'Как минимум две строки с зазорами 8px', '.tags', (_root, children) => {
      const rows = [...new Set(children.map((item) => Math.round(item.top)))].sort((a, b) => a - b)
      const firstRow = children.filter((item) => Math.round(item.top) === rows[0]).sort((a, b) => a.left - b.left)
      const horizontal = (firstRow[1]?.left ?? 0) - (firstRow[0]?.right ?? 0)
      const vertical = (rows[1] ?? 0) - Math.max(...firstRow.map((item) => item.bottom))
      return [rows.length > 1 && near(horizontal, 8) && near(vertical, 8), `Строк: ${rows.length}, зазоры ${Math.round(horizontal)} и ${Math.round(vertical)}px`]
    }, 310),
  ]),
  'css-flex-reader-title': styles('<div class="bar"><div class="title">ДлинноеНазваниеБезПробеловКотороеДолжноСжиматься</div><div class="actions"><button>Избранное</button><button>Открыть</button></div></div>', [
    layout('Название занимает доступное место без выхода кнопок за панель', 'Действия в одной группе внутри панели, название сжимается', '.bar', (root, [title, buttons]) => {
      if (!title || !buttons) return missing
      const bounds = rect(root)
      return [title.width > 0 && title.right <= buttons.left + 1 && buttons.right <= bounds.right + 1 && near(title.top, buttons.top),
        `Название ${Math.round(title.width)}px, выход действий за край ${Math.max(0, Math.round(buttons.right - bounds.right))}px`]
    }, 375),
  ], ['Объясните, как минимальный размер гибкого элемента влияет на длинное название.']),
  'css-grid-layout-header': styles('<div class="layout"><header class="header">Шапка</header><nav>Меню</nav><main>Содержимое</main></div>', [
    computed('Контейнер использует Grid', '.layout', 'display', 'grid'),
    layout('Шапка над двумя колонками', 'Шапка перекрывает обе колонки, меню и содержимое в одном следующем ряду', '.layout', (_root, [head, menu, main]) => {
      if (!head || !menu || !main) return missing
      return [near(menu.top, main.top) && head.bottom <= menu.top + 1 && menu.right <= main.left + 1
        && near(head.left, menu.left) && near(head.right, main.right), `Шапка ${Math.round(head.width)}px, колонки ${Math.round(menu.width)} и ${Math.round(main.width)}px`]
    }),
  ]),
  'css-grid-mobile-first': styles(panel, [
    layout('Одна колонка при 390px', 'Второй блок ниже первого, горизонтального переполнения нет', '.panel', (root, [first, second]) => {
      if (!first || !second) return missing
      const document = root.ownerDocument.documentElement
      return [second.top >= first.bottom - 1 && near(second.left, first.left) && document.scrollWidth <= document.clientWidth + 1,
        `Разница по высоте: ${Math.round(second.top - first.top)}px, ширина документа: ${document.scrollWidth}px`]
    }, 390),
    layout('Две колонки при 960px', 'Оба блока в одном ряду без наложения', '.panel', (_root, [first, second]) => {
      if (!first || !second) return missing
      return [near(second.top, first.top) && second.left >= first.right - 1,
        `Разница по высоте: ${Math.round(second.top - first.top)}px, x второго блока: ${Math.round(second.left)}px`]
    }),
  ]),
  'css-grid-fluid-catalog': styles(cards, [
    computed('Каталог использует Grid', '.catalog', 'display', 'grid'),
    layout('Одноколоночный каталог уже 15rem', 'Карточки помещаются без горизонтального переполнения', '.catalog', (root, children) => {
      const rects = children.map((item) => Math.round(item.left))
      const doc = root.ownerDocument.documentElement
      return [new Set(rects).size === 1 && doc.scrollWidth <= doc.clientWidth + 1, `Колонок: ${new Set(rects).size}, ширина документа: ${doc.scrollWidth}px`]
    }, 220),
    layout('Каталог добавляет колонки на широком экране', 'Несколько колонок шириной от 15rem', '.catalog', (root, children) => {
      const minimum = 15 * px(style(root.ownerDocument.documentElement).fontSize)
      const columns = new Set(children.map((item) => Math.round(item.left))).size
      return [columns >= 2 && children.every((item) => item.width >= minimum - 1), `Колонок: ${columns}, ширина первой: ${Math.round(children[0]?.width ?? 0)}px`]
    }, 1040),
  ]),
  'css-type-article': styles('<article class="lesson">Системный шрифт и ограниченная длина строки помогают спокойно читать теорию. Сравните колонку на широком и узком экране.</article>', [
    check('Читаемая колонка с системным шрифтом', 'Системный шрифт, увеличенный межстрочный интервал и ограниченная ширина', (doc) => {
      const block = doc.querySelector('.lesson')!
      const css = style(block)
      const ratio = px(css.lineHeight) / px(css.fontSize)
      return [/(system-ui|segoe ui|arial|-apple-system|sans-serif)/i.test(css.fontFamily) && ratio > 1
        && rect(block).width < doc.documentElement.clientWidth - 35, `${css.fontFamily} · ${css.lineHeight} · ${Math.round(rect(block).width)}px`]
    }),
  ], ['Убедитесь, что line-height задан без единицы измерения и колонка читаема на узком экране.']),
  'css-type-visible-focus': styles('<button class="action">Сохранить</button> <button class="action">Открыть</button>', [], [
    'Перейдите по кнопкам клавишей Tab. На каждой видна обводка фокуса.',
  ]),
  'css-type-accent-override': styles('<p><a href="#">Общая ссылка</a></p><div class="promo"><a href="#">Промо</a></div><p><a href="#">Вторая общая ссылка</a></p>', [
    check('Акцент меняется только в промокарточке', 'Цвет общих ссылок совпадает и отличается от цвета внутри .promo', (doc) => {
      const colors = [...doc.querySelectorAll('a')].map((item) => style(item).color)
      return [colors[0] === colors[2] && colors[0] !== colors[1], colors.join(' · ')]
    }),
  ], ['Обе ссылки получают цвет через одно правило с CSS-переменной.']),
  'css-motion-card-lift': styles('<div class="card">Карточка под указателем</div><div class="card">Соседняя карточка</div>', [], [
    'При наведении карточка поднимается на 2px, соседняя остаётся на месте, переход короткий.',
  ]),
  'css-motion-status-appear': styles('<p class="status" role="status">Черновик сохранён</p>', [], [
    'При запуске статус появляется короткой анимацией. При системном уменьшении движения текст виден сразу.',
  ]),
  'css-bem-panel': {
    starter: { 'index.html': '<!-- Сверстайте панель и её вариант. -->', 'styles.css': '/* Опишите блок, элемент и модификатор. */' },
    checks: [], manual: ['В разметке различимы блок, заголовок и вариант. Модификатор дополняет базовый класс.'],
  },
  'css-scope-theme': styles(scope, [
    check('Общий цвет рамки и локальный вариант', 'Две обычные рамки одного цвета, промо-рамка другого цвета', (doc) => {
      const rules = [...doc.querySelectorAll('.card')].map(style)
      const colors = rules.map((item) => item.borderTopColor)
      return [rules.every((item) => px(item.borderTopWidth) > 0) && colors[0] === colors[1] && colors[2] !== colors[0], colors.join(' · ')]
    }),
  ], ['Рамки читают общее кастомное свойство, которое переопределяется только у промопанели.']),
}

export function getPlaygroundTask(id: string) {
  return Object.hasOwn(playground, id) ? playground[id] : undefined
}

export const playgroundTaskIds = Object.keys(playground)
