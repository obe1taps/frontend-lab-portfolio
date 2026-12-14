import { check, computed, layout, missing, near, px, rect, style, styles, type PlaygroundTask } from './playground-rules'

const noOverflow = (document: Document) => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
const sameRow = (first: DOMRect, second: DOMRect) => near(first.top, second.top) && second.left >= first.right - 1
const below = (first: DOMRect, second: DOMRect) => second.top >= first.bottom - 1 && near(first.left, second.left)
const color = (red: number, green: number, blue: number) => `rgb(${red}, ${green}, ${blue})`

const responsiveCards = '<div class="offers"><article>HTML</article><article>CSS</article><article>API</article></div>'
const orders = '<div class="orders"><article class="summary">Сводка</article><article>Заказ 2</article><article>Заказ 3</article><article>Заказ 4</article><article>Заказ 5</article></div>'
const slots = '<section class="slot" style="width:260px"><article class="product content"><strong>Курс</strong><span>Теория</span></article></section>'
  + '<section class="slot" style="width:620px"><article class="product content"><strong>Курс</strong><span>Практика</span></article></section>'

function centeredWidth(selector: string, widths: readonly number[], expected: (parent: number) => number) {
  return widths.map((width) => layout(`Ширина и центрирование при ${width}px`, 'Ожидаемая ширина с равными боковыми полями', selector, (root) => {
    const box = rect(root)
    const parent = rect(root.parentElement!)
    const left = box.left - parent.left
    const right = parent.right - box.right
    return [near(box.width, expected(parent.width)) && left >= -1 && near(left, right) && noOverflow(root.ownerDocument),
      `Ширина ${Math.round(box.width)}px, поля ${Math.round(left)} и ${Math.round(right)}px`]
  }, width))
}

function aboveAtOverlap(selector: string, layer: string, under: string) {
  return check('Порядок в точке пересечения', 'Верхний слой над вторым, оба в пределах панели', (document) => {
    const root = document.querySelector(selector)
    const top = root?.querySelector(layer)
    const bottom = root?.querySelector(under)
    if (!root || !top || !bottom) return missing
    const a = rect(top)
    const b = rect(bottom)
    const bounds = rect(root)
    const left = Math.max(a.left, b.left)
    const right = Math.min(a.right, b.right)
    const start = Math.max(a.top, b.top)
    const end = Math.min(a.bottom, b.bottom)
    const overlaps = right - left > 2 && end - start > 2
    const contains = [a, b].every((box) => box.left >= bounds.left - 1 && box.right <= bounds.right + 1
      && box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1)
    const midpoint = overlaps ? document.elementFromPoint((left + right) / 2, (start + end) / 2) : null
    return [contains && !!midpoint && top.contains(midpoint), overlaps ? midpoint?.className || 'Слой не определён' : 'Нет пересечения']
  })
}

function columnsAt(width: number, count: number) {
  return layout(`Адаптивные колонки при ${width}px`, `${count} в первом ряду, без переполнения`, '.offers', (root, children) => {
    if (!children[0] || children.some((box) => !box.width || box.right > rect(root).right + 1)) return [false, 'Карточки выходят за пределы']
    const first = children.filter((box) => near(box.top, children[0]!.top))
    const disjoint = first.slice(1).every((item, index) => sameRow(first[index]!, item))
    return [first.length === count && disjoint && noOverflow(root.ownerDocument), `Карточек в первом ряду: ${first.length}`]
  }, width)
}

export const cssExpansionChecks: Readonly<Record<string, PlaygroundTask>> = {
  'css-layer-action': styles('<button class="action">Сохранить</button> <button class="secondary">Черновик</button>', [
    computed('Цвет основного действия', '.action', 'color', color(19, 89, 173)),
    computed('Базовый цвет', '.secondary', 'color', color(48, 48, 48)),
  ], ['В DevTools виден заранее определённый порядок слоёв для базового цвета и акцента.']),
  'css-layer-notice': styles('<div class="panel"><p class="status warning">Внутреннее предупреждение</p><p class="status">Обычный статус</p></div><p class="status warning">Внешний статус</p>', [
    computed('Только внутреннее предупреждение окрашено', '.panel .warning', 'color', color(155, 40, 68)),
    computed('Внутренний обычный статус', '.panel .status:not(.warning)', 'color', color(48, 48, 48)),
    computed('Внешнее предупреждение', 'body > .warning', 'color', color(48, 48, 48)),
  ]),
  'css-inherit-control': styles('<div class="profile">Настройки <button>Сохранить</button></div>', [
    check('Совпадающая типографика', '18px, интервал 27px и одно семейство', (document) => {
      const profile = style(document.querySelector('.profile')!)
      const button = style(document.querySelector('button')!)
      return [[profile, button].every((item) => item.fontSize === '18px' && item.lineHeight === '27px')
        && profile.fontFamily === button.fontFamily, `${profile.fontSize}/${profile.lineHeight} и ${button.fontSize}/${button.lineHeight} · ${button.fontFamily}`]
    }),
  ], ['У кнопки остался видимый клавиатурный фокус.']),
  'css-inherit-transparent-note': styles('<aside class="notice">Уведомление<p class="message">Текст уведомления</p></aside>', [
    computed('Фон панели', '.notice', 'background-color', color(221, 234, 255)),
    computed('Цвет сообщения', '.message', 'color', color(35, 65, 104)),
    computed('Прозрачный фон сообщения', '.message', 'background-color', 'rgba(0, 0, 0, 0)'),
    computed('Нет собственной рамки', '.message', 'border-top-width', '0px'),
  ]),
  'css-inherit-reset-support': styles('<aside class="help">Справка<p class="note">Подсказка</p></aside>', [
    computed('Отступ панели', '.help', 'padding-left', '16px'),
    computed('Без отступа у подсказки', '.note', 'padding', '0px'),
    computed('Цвет текста подсказки', '.note', 'color', color(35, 65, 104)),
  ], ['Цвет берётся из окружения и не дублируется в правиле подсказки.']),
  'css-size-receipt': styles('<div><section class="receipt">Форма оплаты</section></div>', [
    ...centeredWidth('.receipt', [375, 960], (parent) => Math.min(parent, 480)),
    computed('Внутренний отступ', '.receipt', 'padding', '16px'),
  ]),
  'css-size-video': styles('<div><div class="video"></div></div>', [375, 960].map((width) =>
    layout(`Пропорции видеоблока при ${width}px`, 'Ширина родителя, высота 9/16', '.video', (root) => {
      const area = rect(root)
      return [near(area.width, rect(root.parentElement!).width) && near(area.height, area.width * 9 / 16),
        `${Math.round(area.width)} × ${Math.round(area.height)}px`]
    }, width))),
  'css-size-review-height': styles('<div class="reviews"><article>Короткий отзыв</article><article>Благодарю за быструю доставку и понятные инструкции. '
    + 'Длинный отзыв содержит достаточно текста, чтобы проверить перенос без обрезки. '.repeat(6) + '</article></div>', [
    layout('Высота меняется по содержимому', 'Минимум 90px, длинный отзыв растёт', '.reviews', (root, [short, long]) => {
      if (!short || !long) return missing
      const article = root.children[1]!
      return [short.height >= 89 && long.height > short.height && article.scrollHeight <= article.clientHeight + 1,
        `Короткий: ${Math.round(short.height)}px, длинный: ${Math.round(long.height)}px`]
    }, 375),
  ]),
  'css-stack-card-badge': styles('<div class="tile" style="width:240px;height:130px"><div class="photo" style="background:#b3caee">Фото</div><span class="badge" style="display:block;width:75px;height:26px;background:#ffe19c">Новинка</span></div>', [
    aboveAtOverlap('.tile', '.badge', '.photo'),
  ]),
  'css-stack-modal-map': styles('<div class="stage" style="width:270px;height:130px"><aside class="sidebar" style="width:120px;height:90px;background:#b3caee">Меню</aside><section class="popup" style="width:120px;height:90px;background:#ffe19c">Фильтры</section></div>', [
    aboveAtOverlap('.stage', '.popup', '.sidebar'),
    check('Свободная часть сайдбара видима', 'В левой части считывается сайдбар', (document) => {
      const sidebar = document.querySelector('.sidebar')!
      const box = rect(sidebar)
      return [sidebar.contains(document.elementFromPoint(box.left + 5, box.top + box.height / 2)), 'Левая свободная часть']
    }),
  ]),
  'css-flex-search-actions': styles('<div class="searchbar"><input class="query" aria-label="Поиск"><button class="go">Найти</button></div>', [
    layout('Поле и кнопка измерены на телефоне', 'Одна строка, 12px между элементами и кнопка 100px', '.searchbar', (root, [input, button]) => {
      if (!input || !button) return missing
      const panel = rect(root)
      return [sameRow(input, button) && near(button.width, 100) && near(button.left - input.right, 12)
        && near(input.left, panel.left) && near(button.right, panel.right) && input.width > 0,
      `Поле ${Math.round(input.width)}px, кнопка ${Math.round(button.width)}px, зазор ${Math.round(button.left - input.right)}px`]
    }, 375),
  ]),
  'css-flex-wrap-cabinet': styles('<nav class="quick"><a href="#a">Главная</a><a href="#b">Профиль</a><a href="#c">Заказы</a><a href="#d">Помощь</a></nav>',
    [375, 960].map((width) => layout(`Раскладка действий при ${width}px`, width === 375 ? 'Два ряда по два действия' : 'Один ряд из четырёх', '.quick', (root, boxes) => {
      const [a, b, c, d] = boxes
      if (!a || !b || !c || !d) return missing
      const gap = (left: DOMRect, right: DOMRect) => sameRow(left, right) && near(right.left - left.right, 8)
      const arranged = width === 375 ? gap(a, b) && gap(c, d) && below(a, c) && near(c.top - a.bottom, 8)
        : gap(a, b) && gap(b, c) && gap(c, d)
      return [arranged && boxes.every((box) => near(box.width, 140)) && noOverflow(root.ownerDocument),
        `Рядов: ${new Set(boxes.map((box) => Math.round(box.top))).size}, ширина первого ${Math.round(a.width)}px`]
    }, width))),
  'css-flex-long-header': styles('<div class="order-head"><span class="title">ЗаказСДлиннымИдентификаторомКоторыйНельзяОбрезатьЗаказСДлиннымИдентификатором</span><button class="actions">Открыть</button></div>', [
    layout('Длинный заголовок и доступное действие', 'Действие внутри панели, заголовок переносится', '.order-head', (root, [title, button]) => {
      if (!title || !button) return missing
      const node = root.children[0]!
      const range = root.ownerDocument.createRange()
      range.selectNodeContents(node)
      const lines = range.getClientRects().length
      return [sameRow(title, button) && button.right <= rect(root).right + 1 && lines > 1
        && node.scrollWidth <= node.clientWidth + 1 && noOverflow(root.ownerDocument), `Строк текста: ${lines}, правый край действия: ${Math.round(button.right)}px`]
    }, 375),
  ]),
  'css-grid-places-dashboard': styles('<div class="dashboard"><header>Шапка</header><nav>Меню</nav><main>Данные</main><footer>Итоги</footer></div>', [
    layout('Шапка, меню, данные и подвал', 'Полная ширина, средний ряд с меню 120px и зазором 12px', '.dashboard', (root, [header, menu, main, footer]) => {
      if (!header || !menu || !main || !footer) return missing
      const width = rect(root).width
      return [near(header.width, width) && near(footer.width, width) && below(header, menu) && sameRow(menu, main)
        && below(menu, footer) && footer.top >= main.bottom - 1 && near(menu.width, 120) && near(main.left - menu.right, 12),
      `Меню ${Math.round(menu.width)}px, зазор ${Math.round(main.left - menu.right)}px`]
    }),
  ]),
  'css-grid-places-orders': styles(orders, [
    layout('Общие колонки первого и второго рядов', 'Три равные колонки с зазором 10px', '.orders', (_root, [a, b, c, d, e]) => {
      if (!a || !b || !c || !d || !e) return missing
      return [sameRow(a, b) && sameRow(b, c) && below(a, d) && sameRow(d, e)
        && [b, c, d, e].every((item) => near(a.width, item.width))
        && near(b.left - a.right, 10) && near(c.left - b.right, 10) && near(b.left, e.left),
      `Ряды: ${Math.round(a.top)}px и ${Math.round(d.top)}px`]
    }),
  ]),
  'css-grid-places-summary': styles(orders, [
    layout('Сводка занимает две колонки', 'Два трека у первой карточки и одна справа', '.orders', (_root, [a, b, c, d, e]) => {
      if (!a || !b || !c || !d || !e) return missing
      return [sameRow(a, b) && below(a, c) && sameRow(c, d) && sameRow(d, e)
        && near(a.width, c.width + d.width + 10) && near(b.width, e.width) && near(b.left, e.left),
      `Сводка ${Math.round(a.width)}px, один трек ${Math.round(b.width)}px`]
    }),
  ]),
  'css-responsive-settings': styles('<div class="settings"><nav>Настройки</nav><main>Параметры профиля</main></div>',
    [375, 699, 700, 701, 960].map((width) => layout(`Положение меню при ${width}px`, width < 700 ? 'Одна колонка' : 'Меню слева в том же ряду',
      '.settings', (root, [menu, main]) => {
        if (!menu || !main) return missing
        return [(width < 700 ? below(menu, main) : sameRow(menu, main)) && noOverflow(root.ownerDocument),
          `Смещение: ${Math.round(main.left - menu.left)}px × ${Math.round(main.top - menu.top)}px`]
      }, width))),
  'css-responsive-landing-strip': styles(responsiveCards, [columnsAt(375, 1), columnsAt(768, 2), columnsAt(960, 3)]),
  'css-container-product-tile': styles(slots, [
    check('Две карточки при одном viewport', 'Узкая в колонке, широкая в ряду', (document) => {
      const [small, wide] = [...document.querySelectorAll('.product')]
      const [a, b] = Array.from(small?.children ?? [], rect)
      const [c, d] = Array.from(wide?.children ?? [], rect)
      if (!a || !b || !c || !d) return missing
      return [below(a, b) && sameRow(c, d), `Смещения по Y: ${Math.round(b.top - a.top)}px и ${Math.round(d.top - c.top)}px`]
    }),
  ]),
  'css-container-panel-padding': styles(slots, [
    computed('Отступ в узком контейнере', '.slot:first-child .content', 'padding-left', '8px'),
    computed('Отступ в широком контейнере', '.slot:last-child .content', 'padding-left', '20px'),
  ]),
  'css-container-nested-name': styles('<div class="region" style="width:620px"><div class="widget" style="width:240px"><p class="stat">Завершено 4 задачи</p></div></div>', [
    computed('Внешний контейнер доступен', '.region', 'container-type', 'inline-size'),
    computed('Внутренний контейнер доступен', '.widget', 'container-type', 'inline-size'),
    computed('Размер берётся у нужного предка', '.stat', 'padding', '24px'),
  ]),
  'css-pseudo-checked-order': styles('<label class="order"><input type="checkbox"> Заказ 1</label><label class="order"><input type="checkbox"> Заказ 2</label>', [
    check('Фон отражает отметку только своего заказа', 'Фон #dbeafe только у отмеченной строки', (document) => {
      const rows = [...document.querySelectorAll('.order')]
      const field = document.querySelector('input')!
      const background = () => rows.map((row) => style(row).backgroundColor)
      const before = background()
      field.checked = true
      const selected = background()
      field.checked = false
      const restored = background()
      return [before[0] !== color(219, 234, 254) && selected[0] === color(219, 234, 254)
        && selected[1] === before[1] && restored[0] === before[0], selected.join(' · ')]
    }),
  ]),
  'css-pseudo-order-list': styles('<ul class="orders"><li>Первый</li><li>Второй</li><li>Третий</li><li>Четвёртый</li><li>Пятый</li></ul>', [
    check('Чередование рядов', 'Белый и #e4eeff с чётного пункта', (document) => {
      const colors = [...document.querySelectorAll('.orders > li')].map((item) => style(item).backgroundColor)
      return [colors.length === 5 && colors.every((value, index) => value === (index % 2 ? color(228, 238, 255) : color(255, 255, 255))),
        colors.join(' · ')]
    }),
  ]),
  'css-pseudo-keyboard-ring': styles('<button class="action">Сохранить</button> <button class="action">Закрыть</button>', [],
    ['На обеих кнопках заметен фокус при Tab и Shift+Tab без наведения.']),
  'css-vars-panel-accent': styles('<div class="cabinet"><article class="card">Обычная карточка</article><article class="card promo">Промо</article></div>', [
    check('Есть рамки двух заданных цветов', 'Обычная #1359ad; промо #9b2844', (document) => {
      const frames = [...document.querySelectorAll('.card')].map(style)
      const [card, promo] = frames
      return [!!card && !!promo && frames.every((frame) => px(frame.borderLeftWidth) > 0)
        && card.borderLeftColor === color(19, 89, 173) && promo.borderLeftColor === color(155, 40, 68),
      frames.map((frame) => frame.borderLeftColor).join(' · ')]
    }),
  ], ['Общее кастомное свойство цвета переопределяется только внутри промоварианта.']),
  'css-fluid-dialog-width': styles('<div><article class="confirm">Подтвердите выбранное действие</article></div>',
    centeredWidth('.confirm', [375, 960], (parent) => Math.min(parent - 32, 480))),
  'css-fluid-title-scale': styles('<style>body { margin: 0 }</style><div class="scale" style="container-type:inline-size"><h1 class="dashboard-title">Сводка заказов</h1></div>',
    ([[320, 24], [600, 28], [960, 35.2], [1440, 40]] as const).map(([width, expected]) =>
      check(`Размер заголовка при ${width}px`, `${expected}px`, (document) => {
        const font = px(style(document.querySelector('.dashboard-title')!).fontSize)
        return [near(font, expected), `${font}px`]
      }, width))),
  'css-overflow-orders-table': styles('<div tabindex="0" aria-label="Таблица заказов" class="orders-scroll"><table class="orders-table"><tbody><tr><th scope="row">Заказ 17</th><td>Ожидает</td></tr></tbody></table></div>', [
    check('Ширина таблицы и локальная прокрутка', 'Таблица ≥560px, прокрутка в оболочке', (document) => {
      const wrapper = document.querySelector('.orders-scroll')!
      const table = document.querySelector('table')!
      wrapper.scrollLeft = 32
      return [rect(table).width >= 559 && /^(auto|scroll)$/.test(style(wrapper).overflowX)
        && wrapper.scrollWidth > wrapper.clientWidth && wrapper.scrollLeft > 0 && noOverflow(document),
      `Таблица ${Math.round(rect(table).width)}px, локальный сдвиг ${wrapper.scrollLeft}px, страница ${document.documentElement.scrollWidth}px`]
    }, 375),
  ]),
  'css-overflow-shipment-code': styles('<div class="details"><div class="shipment">ИдентификаторОтправленияСверхдлинныйБезПробеловДляПроверкиПереносаКарточки</div><button>Открыть</button></div>', [
    layout('Длинный код перенесён, действие доступно', 'Место для текста и кнопки в пределах панели', '.details', (root, [code, action]) => {
      if (!code || !action) return missing
      const item = root.children[0]!
      const range = root.ownerDocument.createRange()
      range.selectNodeContents(item)
      const lines = range.getClientRects().length
      return [sameRow(code, action) && action.right <= rect(root).right + 1 && lines > 1
        && item.scrollWidth <= item.clientWidth + 1 && noOverflow(root.ownerDocument), `Строк кода: ${lines}`]
    }, 375),
  ]),
  'css-reduced-delivery-status': styles('<p class="status" role="status">Отправлено</p>', [], [
    'В обычном режиме статус ненадолго меняет оформление. В эмуляции reduce текст виден сразу и animation-name равен none.',
  ]),
  'css-reduced-cta-shift': styles('<button class="cta">Продолжить</button> <button>Назад</button>', [], [
    'Проверьте наведение и клавиатурный фокус. В режиме reduce первая кнопка остаётся неподвижна, цвет меняется.',
  ]),
  'css-reduced-motion-analysis': styles('<p class="status" data-state="saved" role="status">Сохранено</p>', [], [
    'Движение отключено в reduce, текст статуса доступен в обоих режимах. В Computed переход касается одного свойства.',
  ]),
}
