import { previewAttribute } from '@/shared/lib/playground/frame'
import { check, description, inputName, markup, missing, text, type PlaygroundTask } from './playground-rules'

function formCheck(label: string, expected: string, observe: (form: HTMLFormElement) => readonly [boolean, string]) {
  return check(label, expected, (document) => {
    const form = document.querySelector('form')
    return form ? observe(form) : missing
  })
}

function nativeValues(name: string, valid: readonly string[], invalid: readonly string[]) {
  return formCheck('Браузер принимает только допустимые значения', 'Допустимые значения приняты, неверные отклонены', (form) => {
    const field = form.querySelector<HTMLInputElement>(`input[name="${name}"]`)
    if (!field || !field.willValidate || ![...(field.labels ?? [])].some((label) => text(label))) return [false, 'Не найдено подписанное проверяемое поле']
    const previous = field.value
    try {
      const observed = [...valid, ...invalid].map((value) => {
        field.value = value
        return { value, valid: field.validity.valid }
      })
      return [observed.every((result, index) => result.valid === (index < valid.length)),
        observed.map((result) => `${result.value || 'пусто'}: ${result.valid ? 'принято' : 'отклонено'}`).join(' · ')]
    } finally { field.value = previous }
  })
}

function described(label: string, selector: string, expectedText?: string) {
  return check(label, expectedText ?? 'Видимый непустой текст из aria-describedby', (document) => {
    const field = document.querySelector(selector)
    if (!field) return missing
    const description = (field.getAttribute('aria-describedby') ?? '').trim().split(/\s+/)
      .map((id) => document.getElementById(id))
      .filter((node) => node && !node.closest('[hidden], [aria-hidden="true"]') &&
        document.defaultView?.getComputedStyle(node).visibility === 'visible' &&
        node.getClientRects().length > 0)
      .map(text).join(' ')
    return [expectedText ? description === expectedText : !!description, description || 'Описание не найдено']
  })
}

const noPositiveTabIndex = check('Естественный порядок фокуса', 'Нет положительных tabindex', (document) => {
  const positive = [...document.querySelectorAll<HTMLElement>('[tabindex]')].filter((node) => node.tabIndex > 0)
  return [positive.length === 0, `Положительных tabindex: ${positive.length}`]
})

export const htmlExpansionChecks: Readonly<Record<string, PlaygroundTask>> = {
  'html-nav-current': markup([
    check('Две ссылки и состояние текущей страницы', 'Именованная навигация, /orders отмечен как текущий', (document) => {
      const nav = document.querySelector('nav')
      if (!nav) return missing
      const links = [...nav.querySelectorAll('a[href]')]
      const orders = links.find((link) => previewAttribute(link, 'href') === '/orders')
      const returns = links.find((link) => previewAttribute(link, 'href') === '/returns')
      const named = !!nav.getAttribute('aria-label')?.trim() || (nav.hasAttribute('aria-labelledby') && !!description(nav))
      const current = links.filter((link) => !['', 'false'].includes(link.getAttribute('aria-current') ?? ''))
      return [!!(named && orders && returns && /заказ/i.test(description(orders)) && /возврат/i.test(description(returns))
        && orders.getAttribute('aria-current') === 'page' && current.length === 1), `Ссылок: ${links.length}, текущих: ${current.length}`]
    }),
  ]),
  'html-return-steps': markup([
    check('Порядок шагов и вложения', 'Три шага, два вложения во втором', (document) => {
      const steps = [...document.querySelectorAll('ol > li')]
      const bundle = [...(steps[1]?.querySelectorAll('ul > li') ?? [])].map(text)
      return [steps.length === 3 && /^Заполнить заявку/i.test(text(steps[0])) && /^Упаковать заказ/i.test(text(steps[1]))
        && /^Передать посылку/i.test(text(steps[2])) && bundle.length === 2 && bundle.includes('Товар') && bundle.includes('Номер заявки'),
      `Шагов: ${steps.length}, вложения: ${bundle.join(', ')}`]
    }),
  ]),
  'html-order-glossary': markup([
    check('Пары терминов и определений', 'Две полные пары в правильном порядке', (document) => {
      const list = document.querySelector('dl')
      if (!list) return missing
      const entries = [...list.querySelectorAll(':scope > dt, :scope > dd, :scope > div > dt, :scope > div > dd')]
        .map((entry) => `${entry.localName}: ${text(entry)}`)
      return [entries.join('|') === 'dt: Принят|dd: Заявка зарегистрирована|dt: В пути|dd: Посылка передана курьеру', entries.join(' · ')]
    }),
  ]),
  'html-responsive-product': markup([
    check('Кандидаты, слоты и fallback', 'Два варианта ширины, два слота, fallback и alt', (document) => {
      const image = document.querySelector('img')
      if (!image) return missing
      const candidates = (previewAttribute(image, 'srcset') ?? '').split(',').map((item) => item.trim().replace(/\s+/g, ' '))
      const sizes = image.getAttribute('sizes')?.replace(/\s/g, '')
      return [previewAttribute(image, 'src') === 'cup-800.jpg' && image.alt === 'Керамическая чашка'
        && candidates.length === 2 && candidates.includes('cup-400.jpg 400w') && candidates.includes('cup-800.jpg 800w')
        && ['(max-width:600px)100vw,50vw', '(width<=600px)100vw,50vw'].includes(sizes ?? ''), `${candidates.join(', ')} · ${sizes ?? 'без sizes'}`]
    }),
  ]),
  'html-responsive-hero': markup([
    check('Узкий source и широкий fallback', 'Условие и source перед img с текстовой альтернативой', (document) => {
      const source = document.querySelector('picture > source')
      const fallback = document.querySelector<HTMLImageElement>('picture > img')
      if (!source || !fallback) return missing
      const media = source.getAttribute('media')?.replace(/\s/g, '')
      return [!!(source.compareDocumentPosition(fallback) & 4)
        && ['(max-width:599px)', '(width<=599px)'].includes(media ?? '')
        && previewAttribute(source, 'srcset')?.trim() === 'hero-close.jpg' && previewAttribute(fallback, 'src') === 'hero-wide.jpg'
        && fallback.alt === 'Рюкзак на тропе', `Условие: ${media ?? '—'}, alt: ${fallback.alt}`]
    }),
  ]),
  'html-controls-signin': markup([
    formCheck('Подписанные поля входа', 'Именованные почта и текущий пароль в FormData', (form) => {
      const email = form.querySelector<HTMLInputElement>('input[name="email"]')
      const password = form.querySelector<HTMLInputElement>('input[name="password"]')
      const fields = new FormData(form)
      return [email?.type === 'email' && password?.type === 'password' && password.autocomplete === 'current-password'
        && [...(email.labels ?? [])].some((label) => text(label) === 'Почта') && [...(password.labels ?? [])].some((label) => text(label) === 'Пароль')
        && fields.has('email') && fields.has('password'), `Ключи: ${[...fields.keys()].join(', ')}`]
    }),
  ]),
  'html-controls-postcode': markup([
    formCheck('Индекс сохраняет ведущие нули', 'Подписанное текстовое поле с подсказками и значением 001105', (form) => {
      const zip = form.querySelector<HTMLInputElement>('input[name="zip"]')
      const value = new FormData(form).get('zip')
      return [zip?.type === 'text' && inputName(zip) === 'Индекс' && zip.inputMode === 'numeric'
        && zip.autocomplete === 'postal-code' && value === '001105', String(value ?? 'Поле не отправляется')]
    }),
  ]),
  'html-controls-order-payload': markup([
    formCheck('Состав обычной отправки и отправки подарка', 'Номер сохраняется, купон исключён, gift появляется при отметке', (form) => {
      const number = form.querySelector<HTMLInputElement>('input[name="order"]')
      const coupon = form.querySelector<HTMLInputElement>('input[name="coupon"]')
      const gift = form.querySelector<HTMLInputElement>('input[name="gift"]')
      if (!number || !coupon || !gift) return [false, 'Нет одного из полей формы']
      const before = new FormData(form)
      const wasChecked = gift.checked
      gift.checked = true
      const after = new FormData(form)
      gift.checked = wasChecked
      return [number.readOnly && coupon.matches(':disabled') && gift.type === 'checkbox'
        && [number, coupon, gift].every((field) => !!inputName(field))
        && before.get('order') === 'A-17' && !before.has('coupon') && !before.has('gift') && after.get('gift') === 'yes',
      `До отметки: ${[...before.keys()].join(', ')} · после: ${[...after.keys()].join(', ')}`]
    }),
  ]),
  'html-validation-quantity': markup([
    nativeValues('quantity', ['2', '4', '6'], ['', '1', '2.5', '7']),
  ]),
  'html-validation-invite': markup([
    nativeValues('invite', ['AB1234', 'ZZ0000'], ['', 'ab1234', 'XX12345']),
    described('Связанная подсказка к формату', 'input[name="invite"]'),
  ]),
  'html-focus-skip': markup([
    check('Ссылка пропуска перед меню и целью', 'Ранняя ссылка #content, затем nav и main', (document) => {
      const first = document.querySelector<HTMLAnchorElement>('a[href]')
      const nav = document.querySelector('nav')
      const main = document.querySelector('main#content')
      return [!!(first && nav && main && first.tabIndex >= 0 && description(first) === 'К содержанию'
        && previewAttribute(first, 'href') === '#content' && (first.compareDocumentPosition(nav) & 4)
        && (nav.compareDocumentPosition(main) & 4) && document.querySelectorAll('#content').length === 1
        && [...nav.querySelectorAll('a[href]')].some((link) => description(link) === 'Каталог')), first ? description(first) : 'Ссылка отсутствует']
    }),
    noPositiveTabIndex,
  ], ['Пройдите до ссылки клавишей Tab, активируйте переход и проверьте следующую остановку фокуса.']),
  'html-focus-native-actions': markup([
    check('Нативные элементы в порядке обхода', 'Поиск, кнопка «Найти», ссылка «Справка»', (document) => {
      const controls = [...document.querySelectorAll<HTMLElement>('input,button,a[href]')]
        .filter((item) => item.tabIndex >= 0 && !item.matches(':disabled,[type="hidden"]') && item.getClientRects().length > 0)
      const [input, button, link] = controls
      return [controls.length === 3 && input?.matches('form input[name="query"]') === true && !!inputName(input as HTMLInputElement)
        && button?.matches('form button') === true && description(button) === 'Найти'
        && input.closest('form') === button.closest('form') && link?.matches('a:not(form a)') === true
        && description(link) === 'Справка' && previewAttribute(link, 'href') === '/help', controls.map((item) => item.localName).join(' → ')]
    }),
    noPositiveTabIndex,
  ]),
  'html-a11y-close': markup([
    check('Подписанная нативная кнопка', 'Символ × и доступное имя «Закрыть сообщение»', (document) => {
      const button = document.querySelector('button')
      return [button?.type === 'button' && !button.disabled && button.tabIndex >= 0
        && text(button).includes('×') && description(button) === 'Закрыть сообщение', button ? description(button) : 'Кнопка отсутствует']
    }),
  ]),
  'html-a11y-email-error': markup([
    check('Поле с видимой подписью и ошибкой', 'Поле «Почта» с неверным адресом и aria-invalid', (document) => {
      const field = document.querySelector<HTMLInputElement>('input[type="email"][name="email"]')
      return [!!field && [...(field.labels ?? [])].some((item) => text(item) === 'Почта') && field.validity.typeMismatch
        && field.getAttribute('aria-invalid') === 'true', field ? inputName(field) : 'Поле отсутствует']
    }),
    described('Сообщение связано с полем', 'input[name="email"]', 'Введите полный адрес почты'),
  ]),
  'html-meta-repair-dom': markup([
    check('Структура main и уникальный фрагмент', 'Один #order, затем заголовок, абзац и отдельный блок', (document) => {
      const main = document.querySelector('main#order')
      const anchor = [...document.querySelectorAll('a[href]')].find((item) => previewAttribute(item, 'href') === '#order')
      const children = [...(main?.children ?? [])]
      const [title, status, delivery] = children
      return [document.querySelectorAll('#order').length === 1 && !!anchor && description(anchor) === 'К заказу'
        && /^h[1-6]$/.test(title?.localName ?? '') && text(title) === 'Заказ № 17' && status?.localName === 'p'
        && text(status) === 'Статус подтверждён' && text(delivery) === 'Доставка завтра' && children.length === 3,
      children.map((item) => item.localName).join(' · ')]
    }),
  ]),
}
