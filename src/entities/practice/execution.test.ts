// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { executeInGuest } from '@/shared/lib/code-execution/quickjs'
import { practiceTasks } from './catalog'
import { demoWorkbenchTask } from './demo'
import { canAutoCheck, getWorkbenchStarter, prepareExecution } from './execution'
import type { CodeTaskMaterial } from './model'

const task = practiceTasks.find((task) => task.id === 'order-total')!
if (task.kind === 'analysis') throw new Error('Expected automatic task')

const automatic = [...practiceTasks, demoWorkbenchTask].filter(canAutoCheck)
function autoTask(id: string) {
  const found = automatic.find((item) => item.id === id)
  if (!found) throw new Error(`Missing automatic task: ${id}`)
  return found
}

const alternatives = [
  ['loop-full-batches', 'let result = 0; for (; orders >= batch; orders -= batch) result++'],
  ['loop-pages', "const pages = []; for (let i = 1; i <= lastPage; i++) pages.push(i); const result = pages.join(' ')"],
  ['loop-badge-prefix', "let result = ''; let i = 0; while (i < label.length && label[i] !== '/') { if (label[i] !== ' ') result += label[i]; i++ }"],
  ['quantity-input', 'const result = +raw'],
  ['order-total', 'const result = shipping + quantity * price'],
  ['delivery-range', 'const result = !(weight < minWeight || weight > maxWeight)'],
  ['preview-permission', 'const result = isLocked ? false : (isAuthor || isEditor)'],
  ['numeric-form-total', 'const result = +first + +second'],
  ['text-present', 'const result = Boolean(query)'],
  ['invalid-amount', 'const amount = Number(raw); const result = amount !== amount'],
  ['saved-page-size', 'const result = saved == null ? fallback : saved'],
  ['test-grade', "let result = 'Отлично'; if (score < 60) result = 'Повторить'; else if (score < 90) result = 'Зачёт'"],
  ['shipping-price', 'const result = isExpress ? 600 : isLocal && total >= 2000 ? 0 : 300'],
  ['function-profile', "function make(name) { return 'Профиль: ' + (name === undefined ? 'Гость' : name) } const result = make(displayName)"],
  ['arrow-progress', "const render = n => Math.max(0, Math.min(n, 100)) + '%'; const result = render(percent)"],
  ['string-ticket-tail', 'const result = ticket.slice(Math.max(0, ticket.length - 4))'],
  ['array-total-stock', 'const result = stocks.reduce((sum, stock) => sum + stock, 0)'],
  ['array-last-alert', "const result = alerts.length ? alerts.at(-1) : 'Нет уведомлений'"],
  ['array-second-choice', 'const result = Array.isArray(suggestions) && suggestions.length >= 2 ? suggestions[1] : null'],
  ['methods-first-page', 'const result = []; for (let i = 0; i < Math.min(items.length, size); i++) result.push(items[i])'],
  ['methods-replace-slot', 'const result = items.map((value, index) => index === position ? label : value)'],
  ['methods-unique-tag', 'const result = tags.slice(); if (!result.includes(tag)) result.push(tag)'],
  ['map-seconds', 'const result = Array.from(minutes, duration => duration * 60)'],
  ['flatmap-time-slots', "const result = []; for (const day of days) for (const time of day) result.push(time + ' UTC')"],
  ['filter-budget', 'const result = []; for (const price of prices) if (price >= min && price <= max) result.push(price)'],
  ['filter-known-survey', 'const result = []; for (const answer of answers) if (answer != null) result.push(answer)'],
  ['find-budget-option', 'let result = null; for (const price of prices) if (price <= budget) { result = price; break }'],
  ['find-tab-index', 'let result = -1; for (let index = 0; index < labels.length; index++) if (labels[index].startsWith(prefix)) { result = index; break }'],
  ['every-non-empty-cart', 'const result = qty.length > 0 && !qty.some(item => item <= 0)'],
  ['every-no-blank', "const result = !captions.some(label => label.trim() === '')"],
  ['sort-price-display', 'const result = [...prices]; result.sort((a, b) => a - b)'],
  ['sort-top-stock', 'const result = []; for (const n of quantities) { result.push(n); result.sort((a,b)=>b-a); if (result.length > 3) result.pop() }'],
  ['object-product-field', 'const result = Object.prototype.hasOwnProperty.call(product, field) ? product[field] : null'],
  ['practice-cart-total', 'let result = lines.length ? shipping : 0; for (const line of lines) result += line.quantity * line.price'],
  ['practice-budget-catalog', 'const result = []; const matches = items.filter(item => item.price <= budget); matches.sort((a, b) => a.price - b.price); for (const item of matches) result.push(item.name)'],
  ['spread-prefs', 'const result = Object.assign({}, defaults, saved)'],
  ['clone-experiment', 'const result = JSON.parse(JSON.stringify(documentData)); result.settings.flags.ready = enabled'],
  ['optional-profile-name', "const profile = account == null ? null : account.profile; const result = profile == null || profile.displayName == null ? 'Гость' : profile.displayName"],
  ['set-unique-tags', 'const result = []; for (const tag of tags) if (!result.includes(tag)) result.push(tag)'],
  ['promise-label', "const result = (async () => 'Заказ ' + id)()"],
  ['promise-order-settings', 'const result = (async () => [await Promise.resolve(name), await Promise.resolve(theme)])()'],
  ['promise-status-report', "const result = Promise.all(checks.map(async ok => { try { await (ok ? Promise.resolve() : Promise.reject()); return 'fulfilled' } catch { return 'rejected' } }))"],
  ['error-json-fallback', "let result = 0; try { const parsed = JSON.parse(payload); if (typeof parsed === 'number') result = parsed } catch {}"],
  ['throttle-leading-times', 'const result = times.reduce((kept, time) => { if (!kept.length || time - kept.at(-1) >= gap) kept.push(time); return kept }, [])'],
  ['json-serialize-settings', 'const result = JSON.stringify(Object.fromEntries(Object.entries(settings).reverse()), null, 2)'],
  ['json-array-export', "let result; try { const data = JSON.parse(raw); result = JSON.stringify(Array.isArray(data) ? data.filter(s => typeof s === 'string' && s.trim()) : [], null, 2) } catch { result = ' [ ] ' }"],
  ['interview-live-repeat', 'const seen = []; let result = null; for (const id of ids) { if (seen.includes(id)) { result = id; break } seen.push(id) }'],
  ['interview-live-binary-first', 'let lo = 0, hi = numbers.length - 1, result = -1; while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); if (numbers[mid] === target) result = mid; if (numbers[mid] >= target) hi = mid - 1; else lo = mid + 1 }'],
  ['profile-name', 'const result = (entry)'],
  ['cart-counter', 'let result = initial; ++result; ++result'],
  ['rename-draft', 'let result = initialTitle; if (result !== editedTitle) result = editedTitle'],
  ['block-label', 'const label = pageLabel; { let label = previewLabel; console.log(label) } const result = label'],
  ['inventory-snapshot', 'const snapshot = received; let result = snapshot; result--; result += returned'],
  ['product-tag', 'const tagType = typeof entry; const result = tagType'],
  ['missing-avatar', 'const missing = null; const result = missing'],
  ['stock-value', "const product = { available: stock }; const result = product['available']"],
  ['inspect-price', "const card = { price: rawPrice, name: title }; const result = typeof card['price']"],
  ['profile-loading', "let profile; let result = typeof profile; profile = { name: entry }; result += ' ' + typeof profile"],
  ['unpacked-units', 'const full = Math.floor(stock / size); const result = stock - full * size'],
  ['exact-coupon', 'const result = !(submitted !== expectedCode)'],
  ['cart-label', "let result = 'Оформить заказ'; if (items === 0) result = 'Корзина пуста'"],
  ['membership-label', "let result = 'Гость'; if (isMember) result = 'Участник'"],
  ['request-status', "let result = 'Неизвестно'; if (status === 'loading') result = 'Загружаем'; else if (status === 'ready') result = 'Готово'; else if (status === 'error') result = 'Ошибка'"],
  ['function-price', 'const lineTotal = function (price, count) { return count * price }; const result = lineTotal(unitPrice, units)'],
  ['function-delivery-fee', "function fee(total, available) { return available ? total < 1000 ? 80 : 0 : 'недоступна' } const result = fee(total, isAvailable)"],
  ['arrow-price-increase', 'const addFee = (price, extra) => { return extra + price }; const result = addFee(basePrice, fee)'],
  ['arrow-tag-object', 'const tagRecord = label => ({ active: true, label }); const result = tagRecord(tag)'],
  ['string-trim-search', 'const result = raw.toLowerCase().trim()'],
  ['string-path-label', "const end = path.endsWith('/') ? path.length - 1 : path.length; const normalized = path.slice(0, end); const result = normalized.slice(normalized.lastIndexOf('/') + 1)"],
  ['callback-format-price', "function apply(value, formatter) { return formatter(value) } const result = apply(value, function format(amount) { return amount + ' ₽' })"],
  ['callback-count-visible', "const count = (items, predicate) => items.reduce((total, item) => predicate(item) ? total + 1 : total, 0); const result = count(values, item => Boolean(item.trim()))"],
  ['callback-two-stages', 'function run(value, first, second) { const prepared = first(value); return second(prepared) } const result = run(raw, value => value.trim(), value => prefix.concat(value))'],
  ['map-row-labels', "const result = []; for (let i = 0; i < names.length; i++) result.push((i + 1) + '. ' + names[i])"],
  ['filter-substring', 'const result = []; const search = fragment.toLowerCase(); for (const city of cities) if (city.toLowerCase().indexOf(search) >= 0) result.push(city)'],
  ['find-replace-first', 'const result = [...ids]; const index = ids.indexOf(previous); if (index !== -1) result[index] = next'],
  ['some-high-alert', 'let result = false; for (const priority of priorities) if (priority >= urgentFrom) { result = true; break }'],
  ['reduce-cart-sum', 'const add = (total, price) => total + price; const result = prices.reduce(add, 0)'],
  ['reduce-temperature', 'const result = readings.length ? Math.max(...readings) : null'],
  ['reduce-order-summary', 'const result = { paid: 0, free: 0, total: 0 }; for (const cost of costs) { result[cost === 0 ? "free" : "paid"]++; result.total += cost }'],
  ['foreach-audit-labels', "const result = []; for (const id of ids) result.push('ID '.concat(id))"],
  ['object-preference-labels', 'const result = Object.keys(preferences).filter(name => preferences[name] === true)'],
  ['object-catalog-snapshot', 'const result = Object.fromEntries(items.map(item => [item.sku, item.stock]))'],
  ['practice-search-summary', 'const search = query.trim().toLowerCase(); const matching = products.filter(product => product.name.toLowerCase().includes(search)); const result = { names: matching.map(product => product.name), totalStock: matching.reduce((sum, product) => sum + product.stock, 0) }'],
  ['scope-shadow-label', 'const label = base; { const label = draft; console.log(label) } const result = label'],
  ['closure-labeler', 'function factory(tag) { return function format(value) { return tag.concat(value) } } const result = [factory(tagA)(name), factory(tagB)(name)]'],
  ['closure-independent-counters', 'function counter(start) { let value = start; return function next() { value += 1; return value } } const x = counter(a), y = counter(b); const result = [x(), y(), x()]'],
  ['context-price-label', 'function label() { return prefix.concat(this.name) } const result = label.apply(card)'],
  ['context-apply-range', 'function sum(first, second) { return first + second + this.base } const result = Reflect.apply(sum, config, values)'],
  ['context-deferred-label', 'function label(left, right) { return left.concat(this.name, right) } const callback = right => label.call(card, prefix, right); const result = callback(suffix)'],
  ['destructure-title', "const { name: title } = profile; const result = title === undefined ? 'Гость' : title"],
  ['rest-public-fields', "const result = Object.fromEntries(Object.entries(record).filter(([name]) => name !== 'id'))"],
  ['copy-edit-preference', 'const view = Object.assign({}, config.view, { pageSize: size }); const result = Object.assign({}, config, { view })'],
  ['map-count-target', 'const counts = new Map(); statuses.forEach(status => counts.set(status, (counts.get(status) ?? 0) + 1)); const result = counts.get(target) ?? 0'],
  ['map-latest-rows', 'const latest = new Map(); for (const [id, status] of entries) latest.set(id, status); const result = Array.from(latest.entries())'],
  ['proto-default-layout', 'const config = {}; Object.setPrototypeOf(config, defaults); const result = config.layout'],
  ['class-stock-counter', 'class Inventory { constructor(quantity) { this.quantity = quantity } remove(count) { this.quantity = this.quantity - count } } const inventory = new Inventory(stock); inventory.remove(amount); const result = inventory.quantity'],
  ['class-title-badge', 'class Card { constructor(text) { this.text = text } display() { return this.text } } class Pinned extends Card { display() { return badge.concat(super.display()) } } const result = new Pinned(title).display()'],
  ['error-order-log', 'const order = []; const result = Promise.resolve().then(() => { order.push(later); return order }); order.push(immediate)'],
  ['error-loader-state', "let loading = true; const request = succeeds ? Promise.resolve() : Promise.reject(new Error('offline')); const result = request.then(() => 'ready', () => 'error').finally(() => { loading = false }).then(status => ({ loading, status }))"],
  ['json-parse-profile', "let result = 'Гость'; try { const parsed = JSON.parse(raw); if (parsed != null && Object.hasOwn(parsed, 'name') && typeof parsed.name === 'string') result = parsed.name } catch {}"],
  ['interview-live-first-index', 'const result = ids.findIndex(id => id === target)'],
  ['sum-numbers', 'function sumNumbers(numbers) { let sum = 0; for (const number of numbers) sum += number; return sum }'],
  ['math-catalog-pages', 'const result = (count - (count % size)) / size + Number(count % size !== 0)'],
  ['math-discount-range', 'const result = Math.max(0, Math.min(requested, limit))'],
  ['math-shipping-quote', "const clean = raw.trim(); const value = Number(clean); let result = null; if (clean && Number.isSafeInteger(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER - fee) result = value + fee"],
  ['inclusion-published-status', 'const result = allowed.some(value => value === status || Object.is(value, status))'],
  ['inclusion-editable-label', "const label = typed.trim().toLowerCase(); const result = label.length > 0 && keys.some(key => key === label)"],
  ['inclusion-unselected-products', 'const result = products.map(({ id }) => id).filter(id => !selected.some(key => key === id || Object.is(key, id)))'],
  ['unpack-contact-name', "const result = contact.name === undefined ? 'Посетитель' : contact.name"],
  ['unpack-remaining-links', 'const result = links.slice(1)'],
  ['unpack-merge-display', 'const result = Object.assign({}, defaults, overrides)'],
  ['optional-notification-count', 'const preferences = profile == null ? null : profile.preferences; const unread = preferences == null ? null : preferences.unread; const result = unread == null ? fallback : unread'],
  ['optional-feature-flag', 'let result = defaultFlag; if (config != null && config.flags != null && config.flags[feature] != null) result = config.flags[feature]'],
  ['optional-order-view', "const customer = order && order.customer; const result = { name: customer == null || customer.name == null ? 'Гость' : customer.name, discount: order == null || order.discount == null ? standard : order.discount }"],
  ['errors-title-status', "const title = raw.trim(); let result = { ok: false, field: 'title' }; if (title.length) result = { ok: true, title }"],
  ['errors-parse-draft-count', 'function read() { let data; try { data = JSON.parse(raw) } catch { return null } return data && Number.isInteger(data.count) && data.count >= 0 ? data.count : null } const result = read()'],
  ['errors-import-trace', "let status = 'broken'; let data; try { data = JSON.parse(raw); status = 'invalid' } catch {} if (status === 'invalid' && typeof data?.name === 'string' && data.name.trim()) status = 'ready'; const result = ['start', status, 'cleanup']"],
  ['closure-delayed-snapshot', 'function remember(value) { return () => value } const original = remember(start); let page = start; function current() { return page } page = next; const result = [original(), current()]'],
  ['closure-row-handlers', 'function keep(value) { return () => value } const reads = rows.map(keep); const result = []; for (const i of positions) result.push(reads[i]())'],
  ['closure-independent-reservations', "function counter(n) { return () => (n = Math.max(0, n - 1)) } const actions = { L: counter(left), R: counter(right) }; const result = requests.map(key => actions[key]())"],
  ['immutable-order-postcode', 'const result = Object.assign({}, order); result.delivery = Object.assign({}, order.delivery, { postcode })'],
  ['immutable-mark-sku', 'const result = []; for (const item of items) result.push(item.id === target ? Object.assign({}, item, { selected: true }) : item)'],
  ['immutable-edit-log', 'const profile = Object.assign({}, state.profile, { name }); const next = Object.assign({}, state, { profile }); const result = { oldName: state.profile.name, newName: profile.name, freshRoot: !Object.is(next, state), freshProfile: !Object.is(profile, state.profile), sharedItems: Object.is(next.items, state.items) }'],
  ['weak-cache-identity', 'const a = { id }, b = { id }; const map = new WeakMap(); map.set(a, version); const result = [map.get(a), map.has(b)]'],
  ['weak-touched-rows', 'const records = keys.map(label => ({ label })); const store = new WeakSet(); const result = []; for (const n of order) { const entry = records[n]; result.push(!store.has(entry)); store.add(entry) }'],
  ['weak-delete-hidden-state', "const panels = [{}, {}]; const store = new WeakMap(panels.map((panel, index) => [panel, initial[index]])); if (reset !== 'none') store.delete(panels[reset === 'left' ? 0 : 1]); const result = [...panels.map(panel => store.has(panel)), ...panels.map(panel => store.has(panel) ? store.get(panel) : null)]"],
  ['iterator-catalog-preview', 'const result = []; for (const row of rows) { if (result.length >= limit) break; result.push(row) }'],
  ['iterator-page-offsets', 'const result = Array.from({ length: Math.ceil(count / size) }, (_, index) => index * size)'],
  ['iterator-paired-streams', 'const result = []; for (let i = 0; i < left.length && i < right.length; i++) result.push([left[i], right[i]])'],
  ['async-recover-count', "async function load() { try { return await (ok ? Promise.resolve(count) : Promise.reject(new Error('offline'))) } catch { return fallback } } const result = load()"],
  ['async-loader-outcome', "async function load() { let loading = true; let status, value; try { value = await (ok ? Promise.resolve(title) : Promise.reject('offline')); status = 'ready' } catch { status = 'error'; value = null } finally { loading = false } return { status, title: value, loading } } const result = load()"],
  ['async-retry-once', "const invoke = status => status === 'ok' ? Promise.resolve(status) : Promise.reject(status); const result = invoke(attempts[0]).then(status => ({ status, calls: 1 }), status => status === 'temporary' ? invoke(attempts[1]).then(value => ({ status: value, calls: 2 }), error => ({ status: error, calls: 2 })) : { status, calls: 1 })"],
  ['promises-combine-widgets', "async function load() { try { const one = await Promise.resolve(left); const two = await (offline ? Promise.reject('offline') : Promise.resolve(right)); return [one, two] } catch { return null } } const result = load()"],
  ['promises-partial-statuses', "const result = Promise.all(items.map(value => (value === null ? Promise.reject('fail') : Promise.resolve(value)).then(() => 'ready', () => 'error')))"],
  ['promises-mirror', "const result = new Promise(resolve => { let failures = mirrors.length; if (!failures) resolve(-1); for (const value of mirrors) { const job = value === null ? Promise.reject('offline') : Promise.resolve(value); job.then(resolve, () => { if (--failures === 0) resolve(-1) }) } })"],
  ['microtask-status-trace', 'const trace = [start]; async function run() { await 0; trace.push(finish); return trace } const result = run(); trace.push(sync)'],
  ['microtask-branch-trace', 'const trace = []; async function first() { await 0; trace.push(open); await 0; trace.push(close) } const a = first(); const b = Promise.resolve().then(() => trace.push(side)); const result = Promise.all([a, b]).then(() => trace)'],
  ['dom-view-notification-labels', 'const result = []; for (const entry of notifications) if (entry.unread === true) result.push(entry.title)'],
  ['event-path-nearest-action', 'const item = path.find(value => value !== null); const result = item === undefined ? null : item'],
  ['lifecycle-subscription-count', "let active = false; const result = steps.reduce((count, item) => { if (item === 'event') return count + Number(active); active = item === 'mount'; return count }, 0)"],
  ['esm-pure-cart-summary', 'let subtotal = 0; for (const cost of costs) subtotal += cost; const result = { count: costs.length, subtotal, total: shipping + subtotal }'],
] as const

describe('Практика в QuickJS', () => {
  it('обрабатывает реальные наборы задач и эталоны в той же среде, что используется в редакторе', async () => {
    expect(automatic).toHaveLength(141)
    const errors: unknown[] = []
    for (const exercise of automatic) {
      const results = await executeInGuest(prepareExecution(exercise, exercise.solution, true))
      const failures = results.filter((item) => !item.passed)
      if (failures.length) errors.push({ id: exercise.id, failures })
    }
    expect(errors).toEqual([])
  }, 20_000)

  it('проверяет стартовые шаблоны, принимает эквивалентную обёртку и отклоняет неверный тип во всём автокаталоге', async () => {
    expect(alternatives.map(([id]) => id).sort()).toEqual(automatic.map(({ id }) => id).sort())
    for (const exercise of automatic) {
      const variants = [
        [getWorkbenchStarter(exercise), false, 'шаблон'],
        [exercise.entry ? exercise.solution : `const result = (() => {\n${exercise.solution}\nreturn result\n})()`, true, 'обёртка'],
        [exercise.entry ? 'function sumNumbers() { return Symbol() }' : 'const result = Symbol()', true, 'неверный тип'],
      ] as const
      for (const [source, check, test] of variants) {
        const results = await executeInGuest(prepareExecution(exercise, source, check))
        const label = `${exercise.id}: ${test}`
        expect(results.filter((item) => item.error), label).toEqual([])
        expect(results.every((item) => item.passed === (test !== 'неверный тип')), label).toBe(true)
      }
    }
  }, 20_000)

  it.each(alternatives)('принимает самостоятельно написанный вариант для %s', async (id, source) => {
    const results = await executeInGuest(prepareExecution(autoTask(id), source, true))
    expect(results.filter((item) => !item.passed)).toEqual([])
  })

  it.each([
    ['methods-replace-slot', 'const result = items.map((value, index) => index === Math.trunc(position) ? label : value)'],
    ['filter-known-survey', 'const result = answers.filter(Boolean)'],
    ['destructure-title', "const result = profile.name ?? 'Гость'"],
    ['object-product-field', 'const result = product[field] ?? null'],
    ['map-count-target', 'const result = statuses.filter(value => value === target).length'],
    ['some-high-alert', 'const result = priorities.length > 0'],
    ['interview-live-binary-first', 'const result = numbers.lastIndexOf(target)'],
    ['math-catalog-pages', 'const result = Math.floor(count / size)'],
    ['inclusion-published-status', 'const result = allowed.some(value => String(value) === String(status))'],
    ['unpack-contact-name', "const result = contact.name ?? 'Посетитель'"],
    ['optional-notification-count', 'const result = profile?.preferences?.unread || fallback'],
    ['errors-parse-draft-count', 'let result = null; try { const value = Number(JSON.parse(raw)?.count); if (Number.isInteger(value) && value >= 0) result = value } catch {}'],
    ['closure-delayed-snapshot', 'let page = start; const read = () => page; page = next; const result = [read(), read()]'],
    ['immutable-mark-sku', 'const result = items.map(item => { if (item.id === target) item.selected = true; return item })'],
    ['weak-touched-rows', 'const seen = new Set(); const result = order.map(index => { const key = keys[index]; const fresh = !seen.has(key); seen.add(key); return fresh })'],
    ['iterator-paired-streams', 'const result = left.map((value, i) => [value, right[i]])'],
    ['async-retry-once', "const retry = attempts[0] !== 'ok'; const result = Promise.resolve({ status: attempts[Number(retry)], calls: retry ? 2 : 1 })"],
    ['promises-mirror', "const jobs = mirrors.map(value => value === null ? Promise.reject('offline') : Promise.resolve(value)); const result = Promise.race(jobs).catch(() => -1)"],
    ['microtask-status-trace', 'const result = Promise.resolve([start, finish, sync])'],
    ['dom-view-notification-labels', 'const result = notifications.filter(item => item.unread && item.title).map(item => item.title)'],
    ['event-path-nearest-action', 'const result = path.find(Boolean) ?? null'],
    ['lifecycle-subscription-count', "let active = false, result = 0; for (const step of steps) { if (step === 'mount') active = true; else if (active) result++ }"],
    ['esm-pure-cart-summary', 'let subtotal = shipping; for (const cost of costs) subtotal += cost; const result = { count: costs.length, subtotal, total: subtotal }'],
  ] as const)('отклоняет решение с пропущенным пограничным случаем для %s', async (id, source) => {
    const results = await executeInGuest(prepareExecution(autoTask(id), source, true))
    expect(results.some(({ passed }) => passed)).toBe(true)
    expect(results.some(({ passed, error }) => !passed && !error)).toBe(true)
  })

  it('проверяет каждый случай и сохраняет консоль с понятными значениями', async () => {
    const results = await executeInGuest(prepareExecution(task, 'console.warn("вход", [price, quantity]); const result = 440', true))
    expect(results.map((result) => result.passed)).toEqual([true, false])
    expect(results[0]?.logs[0]).toEqual({ level: 'warn', text: 'вход [120, 3]' })
  })

  it('обрабатывает синтаксис, runtime и бесконечный цикл', async () => {
    for (const [source, kind] of [['const result =', 'syntax'], ['throw new Error("учебная ошибка")', 'runtime'], ['while (true) {}', 'timeout']] as const) {
      const [result] = await executeInGuest(prepareExecution(task, source, false), 65)
      expect(result?.error?.kind).toBe(kind)
    }
  })

  it('сохраняет сообщение и при выбрасывании примитива', async () => {
    const [result] = await executeInGuest(prepareExecution(task, 'throw null', false))
    expect(result?.error).toEqual({ kind: 'runtime', message: 'Выброшено: null' })
  })

  it('предоставляет только вычислительную среду и прерывает чрезмерный вывод', async () => {
    const source = 'for(let index = 0; index < 80; index++) console.log(index); const result = [typeof document, typeof localStorage, typeof fetch, typeof postMessage, typeof indexedDB]'
    const [result] = await executeInGuest(prepareExecution(task, source, false))
    expect(result?.value).toBe('["undefined", "undefined", "undefined", "undefined", "undefined"]')
    expect(result?.logs).toHaveLength(40)
  })

  it('сравнивает массивы и объекты и обнаруживает изменение входных данных', async () => {
    const fixture = { ...task, preserveInputs: true, cases: [{ inputs: { items: [1, 2] }, expected: { total: 3, rows: [1, 2] } }] } as const
    const [valid] = await executeInGuest(prepareExecution(fixture, 'const result = { rows: items, total: 3 }', true))
    const [changed] = await executeInGuest(prepareExecution(fixture, 'items.pop(); const result = { total: 3, rows: [1, 2] }', true))
    expect(valid?.passed).toBe(true)
    expect(changed).toMatchObject({ passed: false, mutated: true })
  })

  it('разрешает менять orders и не переносит переназначения и мутации между наборами', async () => {
    const batches = autoTask('loop-full-batches')
    const result = await executeInGuest(prepareExecution(batches, 'let result = 0; while (orders >= batch) { orders -= batch; result++ }', true))
    expect(result.map((item) => [item.value, item.passed])).toEqual([['2', true], ['0', true], ['2', true], ['0', true], ['1', true]])
    const input = { data: [1, 2, 3] }
    const fixture: CodeTaskMaterial = { ...task, cases: [{ inputs: input, expected: 3 }, { inputs: input, expected: 3 }] }
    const independent = await executeInGuest(prepareExecution(fixture, 'const result = data.pop()', true))
    expect(independent.map((item) => item.passed)).toEqual([true, true])
    expect(input.data).toEqual([1, 2, 3])
  })

  it('различает новые ссылки, глубокую копию и мутацию исходного объекта после переназначения', async () => {
    const fixture = autoTask('methods-unique-tag')
    const alias = await executeInGuest(prepareExecution(fixture, 'const result = tags.includes(tag) ? tags : [...tags, tag]', true))
    expect(alias[1]).toMatchObject({ passed: false, aliased: true, mutated: false })
    const mutation = await executeInGuest(prepareExecution(fixture, 'if (!tags.includes(tag)) tags.push(tag); const result = [...tags]; tags = []', true))
    expect(mutation[0]).toMatchObject({ passed: false, mutated: true })
    const copy = await executeInGuest(prepareExecution(fixture, 'tags = tags.includes(tag) ? [...tags] : [...tags, tag]; const result = tags', true))
    expect(copy.every((item) => item.passed)).toBe(true)
    const shallow = 'const result = { ...documentData, settings: { ...documentData.settings, flags: { ...documentData.settings.flags, ready: enabled } } };'
    const shallowResult = await executeInGuest(prepareExecution(autoTask('clone-experiment'), shallow, true))
    expect(shallowResult[1]).toMatchObject({ aliased: true, passed: false })
  })

  it('различает обычный результат, промис, пустой слот и значение undefined', async () => {
    const expected = autoTask('promise-label')
    const immediate = await executeInGuest(prepareExecution(expected, "const result = 'Заказ ' + id", true))
    expect(immediate.every((item) => item.promiseMismatch && !item.passed)).toBe(true)
    const fixture: CodeTaskMaterial = { ...task, cases: [{ inputs: {}, expected: [undefined] }] }
    const [hole] = await executeInGuest(prepareExecution(fixture, 'const result = new Array(1)', true))
    expect(hole).toMatchObject({ value: '[[пустой слот]]', passed: false })
  })

  it('сравнивает данные JSON независимо от оформления и сохраняет типы и порядок массива', async () => {
    const fixture: CodeTaskMaterial = {
      ...task, comparison: 'json', cases: [{ inputs: {}, expected: '{"items":[1,2],"empty":null}' }],
    }
    const answers = [
      ['{ "empty": null, "items": [1, 2] }', true],
      ['{"items":[2,1],"empty":null}', false],
      ['{"items":["1",2],"empty":null}', false],
      ['{"items":[1,2],"empty":1e999}', false],
      ['{"items":[1,2],"empty":null,"extra":0}', false],
      ['{invalid JSON}', false],
    ] as const
    for (const [json, passed] of answers) {
      const [result] = await executeInGuest(prepareExecution(fixture, `const result = ${JSON.stringify(json)}`, true))
      expect(result, json).toMatchObject({ passed })
      expect(result?.error, json).toBeUndefined()
    }
  })

  it('отличает ошибку в настройке случая от ошибки решения', async () => {
    const request = prepareExecution(task, 'const result = 0', true)
    const [result] = await executeInGuest({
      ...request, cases: [{ ...request.cases[0], setup: 'let 1 = 2' }],
    })
    expect(result?.error).toMatchObject({ kind: 'checker', message: expect.stringContaining('SyntaxError:') })
  })

  it.each([
    ['const fixed = 1; fixed = 2', 'runtime', 'readonly', 'TypeError'],
    ['const item = Object.freeze({ value: 1 }); item.value = 2', 'runtime', 'readonly', 'TypeError'],
    ['const result = missing', 'runtime', 'reference', 'ReferenceError'],
    ['const total = 1', 'runtime', 'missing-result', 'ReferenceError'],
    ['const result = new Array(-1)', 'runtime', 'range', 'RangeError'],
    ['const result = null.property', 'runtime', 'type', 'TypeError'],
    ['const result = document.title', 'environment', 'unsupported', 'ReferenceError'],
    ['const result = new ArrayBuffer(32 * 1024 * 1024)', 'environment', 'memory', 'out of memory'],
  ] as const)('сохраняет техническую диагностику для %s', async (source, kind, reason, technical) => {
    const [result] = await executeInGuest(prepareExecution(task, source, true))
    expect(result?.error).toMatchObject({ kind, reason, message: expect.stringContaining(technical) })
  })
})
