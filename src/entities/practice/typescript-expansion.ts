import type { TypeScriptTask } from './typescript-catalog'

function checked(
  bindings: readonly string[], label: string, positive: string, negative: string,
  runtime?: TypeScriptTask['runtime'], forbidAssertions: TypeScriptTask['forbidAssertions'] = true,
): TypeScriptTask {
  return {
    bindings, runtime, forbidAny: true, forbidAssertions,
    starter: { 'solution.ts': '// Напишите решение здесь.' },
    checks: [{ label, source: positive }, { label: 'Недопустимый контракт отклоняется', source: negative }],
  }
}

export const expansionTypeScriptTasks: Readonly<Record<string, TypeScriptTask>> = {
  "ts-arrays-first": checked(["firstLabel"], "Подписи читаются из readonly-списка", `
    const frozen: readonly string[] = ['x'];
    const output = firstLabel(frozen);
    type Result = Assert<Equal<typeof output, string>>;
    type Input = Assert<Equal<Parameters<typeof firstLabel>, [readonly string[]]>>;
  `, `
    // @ts-expect-error Метки должны быть строками
    firstLabel([12]);
  `, {
    entry: "__lab.__frontendLab_firstLabel(labels)",
    cases: [
      { inputs: { labels: [] }, expected: "Нет подписи" },
      { inputs: { labels: [""] }, expected: "" },
      { inputs: { labels: ["Чай", "кофе"] }, expected: "Чай" },
    ],
  }),
  "ts-arrays-coordinate": checked(["Coordinate", "moveRight"], "Тип результата сохраняет readonly-пару", `
    type Pair = Assert<Equal<Coordinate, readonly [number, number]>>;
    const value = moveRight([1, 2] as const, 3);
    type Result = Assert<Equal<typeof value, Coordinate>>;
  `, `
    // @ts-expect-error Координат ровно две
    moveRight([1, 2, 3], 1);
    // @ts-expect-error Смещение числовое
    moveRight([1, 2], '1');
  `, {
    entry: "__lab.__frontendLab_moveRight(point, delta)",
    preserveInputs: true,
    freshResult: "shallow",
    cases: [
      { inputs: { point: [2, 4], delta: 5 }, expected: [7, 4] },
      { inputs: { point: [0, -1], delta: 0 }, expected: [0, -1] },
      { inputs: { point: [2, 4], delta: -5 }, expected: [-3, 4] },
    ],
  }),
  "ts-alias-panel-key": checked(["PanelKey", "initialPanel"], "Ключи и начальное состояние точны", `
    type Key = Assert<Equal<PanelKey, 'account' | 'notifications'>>;
    type Initial = Assert<Equal<typeof initialPanel, 'account'>>;
    const allowed: PanelKey = 'notifications';
  `, `
    // @ts-expect-error Ключа security нет в меню
    const invalid: PanelKey = 'security';
  `),
  "ts-alias-selectable-row": checked(["BaseRow", "SelectableRow", "visibleTitle"], "Форма строки и подпись совместимы с контрактом", `
    const row: SelectableRow = { id: 1, title: 'HTML', selected: false };
    const base: BaseRow = row;
    type Fields = Assert<Equal<keyof BaseRow, 'id' | 'title'>>;
    type Id = Assert<Equal<BaseRow['id'], number>>;
    type Title = Assert<Equal<BaseRow['title'], string>>;
    type Selected = Assert<Equal<SelectableRow['selected'], boolean>>;
    type Arg = Assert<Equal<Parameters<typeof visibleTitle>[0], SelectableRow>>;
    type Return = Assert<Equal<ReturnType<typeof visibleTitle>, string>>;
  `, `
    // @ts-expect-error Явный статус выбора обязателен
    visibleTitle({ id: 0, title: 'CSS' });
    // @ts-expect-error id числовой
    const invalid: BaseRow = { id: '1', title: 'CSS' };
  `, {
    entry: "__lab.__frontendLab_visibleTitle(row)",
    cases: [
      { inputs: { row: { id: 1, title: "HTML", selected: false } }, expected: "HTML" },
      { inputs: { row: { id: 0, title: "", selected: true } }, expected: "Выбрано: " },
      { inputs: { row: { id: 2, title: "CSS", selected: true } }, expected: "Выбрано: CSS" },
    ],
  }),
  "ts-union-delivery-state": checked(["Delivery", "deliveryLabel"], "У каждого статуса своя нагрузка", `
    const a: Delivery = { status: 'loading' };
    const b: Delivery = { status: 'ready', days: 0 };
    const c: Delivery = { status: 'failed', message: '' };
    type Tag = Assert<Equal<Delivery['status'], 'loading' | 'ready' | 'failed'>>;
    type Output = Assert<Equal<ReturnType<typeof deliveryLabel>, string>>;
  `, `
    // @ts-expect-error У ready всегда есть days
    deliveryLabel({ status: 'ready' });
    // @ts-expect-error У failed всегда есть message
    const wrong: Delivery = { status: 'failed', days: 2 };
  `, {
    entry: "__lab.__frontendLab_deliveryLabel(value)",
    cases: [
      { inputs: { value: { status: "loading" } }, expected: "Загрузка" },
      { inputs: { value: { status: "ready", days: 0 } }, expected: "Доставка: 0" },
      { inputs: { value: { status: "ready", days: 3 } }, expected: "Доставка: 3" },
      { inputs: { value: { status: "failed", message: "" } }, expected: "" },
      { inputs: { value: { status: "failed", message: "Сбой" } }, expected: "Сбой" },
    ],
  }),
  "ts-union-annotated-card": checked(["AnnotatedCard", "hasNote"], "Пометка обязательна и может отсутствовать как значение", `
    type Id = Assert<Equal<AnnotatedCard['id'], number>>;
    type Title = Assert<Equal<AnnotatedCard['title'], string>>;
    type Note = Assert<Equal<AnnotatedCard['note'], string | null>>;
    type Result = Assert<Equal<ReturnType<typeof hasNote>, boolean>>;
  `, `
    // @ts-expect-error Ключ note обязателен
    const incomplete: AnnotatedCard = { id: 0, title: '' };
    // @ts-expect-error Число не является текстом пометки
    hasNote({ id: 1, title: 'Курс', note: 12 });
  `, {
    entry: "__lab.__frontendLab_hasNote(card)",
    cases: [
      { inputs: { card: { id: 0, title: "", note: null } }, expected: false },
      { inputs: { card: { id: 0, title: "", note: "" } }, expected: true },
      { inputs: { card: { id: 1, title: "курс", note: "важно" } }, expected: true },
    ],
  }),
  "ts-literal-dashboard-views": checked(["views", "View"], "Типы сохраняют порядок и литеральные значения", `
    type Values = Assert<Equal<typeof views, readonly ['grid', 'list', 'table']>>;
    type Value = Assert<Equal<View, 'grid' | 'list' | 'table'>>;
    const a: View = views[2];
  `, `
    // @ts-expect-error gallery не присутствует в списке
    const unknownView: View = 'gallery';
    // @ts-expect-error Кортеж доступен на чтение
    views[0] = 'grid';
  `, undefined, "except-const"),
  "ts-literal-alert-tone": checked(["Tone", "toneLabel"], "Разрешены только два тона", `
    type Allowed = Assert<Equal<Tone, 'info' | 'error'>>;
    type Output = Assert<Equal<ReturnType<typeof toneLabel>, string>>;
    type Input = Assert<Equal<Parameters<typeof toneLabel>[0], Tone>>;
  `, `
    // @ts-expect-error То́на warning нет в договоре
    toneLabel('warning');
  `, {
    entry: "__lab.__frontendLab_toneLabel(tone)",
    cases: [
      { inputs: { tone: "info" }, expected: "Информация" },
      { inputs: { tone: "error" }, expected: "Ошибка" },
    ],
  }),
  "ts-optional-page-limit": checked(["Query", "pageLimit"], "Тип запроса учитывает обязательность и отсутствие лимита", `
    const request: Query = { term: 'CSS' };
    const explicit: Query = { term: 'CSS', limit: 0 };
    type Limit = Assert<Equal<Query['limit'], number | undefined>>;
    type Result = Assert<Equal<ReturnType<typeof pageLimit>, number>>;
  `, `
    // @ts-expect-error Строка запроса обязательна
    pageLimit({ limit: 3 });
    // @ts-expect-error Лимит числовой
    pageLimit({ term: '', limit: '3' });
  `, {
    entry: "__lab.__frontendLab_pageLimit(query)",
    cases: [
      { inputs: { query: { term: "CSS" } }, expected: 20 },
      { inputs: { query: { term: "", limit: 0 } }, expected: 0 },
      { inputs: { query: { term: "TS", limit: 4 } }, expected: 4 },
    ],
  }),
  "ts-readonly-tags-summary": checked(["TagView", "tagSummary"], "Функция читает readonly-структуру", `
    const tags: readonly string[] = ['a'];
    const view: TagView = { tags };
    type List = Assert<Equal<TagView['tags'], readonly string[]>>;
    type Result = Assert<Equal<ReturnType<typeof tagSummary>, string>>;
  `, `
    function attempt(view: TagView) {
      // @ts-expect-error Поле доступно только на чтение
      view.tags = [];
      // @ts-expect-error Массив доступен только на чтение
      view.tags.push('CSS');
    }
  `, {
    entry: "__lab.__frontendLab_tagSummary(view)",
    cases: [
      { inputs: { view: { tags: [] } }, expected: "Без тегов" },
      { inputs: { view: { tags: [""] } }, expected: "" },
      { inputs: { view: { tags: ["HTML", "CSS"] } }, expected: "HTML · CSS" },
    ],
  }),
  "ts-special-count-input": checked(["readCount"], "На входе unknown, на выходе конечное число или null", `
    type Input = Assert<Equal<Parameters<typeof readCount>, [unknown]>>;
    type Output = Assert<Equal<ReturnType<typeof readCount>, number | null>>;
    function verify(value: unknown) { return readCount(value) }
  `, `
    // @ts-expect-error Аргумент нужно передать явно
    readCount();
  `, {
    entry: "__lab.__frontendLab_readCount(input)",
    cases: [
      { inputs: { input: 0 }, expected: 0 },
      { inputs: { input: -2 }, expected: -2 },
      { inputs: { input: 2.5 }, expected: 2.5 },
      { inputs: { input: "0" }, expected: null },
      { inputs: { input: null }, expected: null },
      { inputs: { input: true }, expected: null },
      { inputs: { input: NaN }, expected: null },
      { inputs: { input: Infinity }, expected: null },
    ],
  }),
  "ts-special-action": checked(["OnDismiss", "ensureDismissible"], "Обработчик не сообщает результат вызывающему коду", `
    type Handler = Assert<Equal<OnDismiss, (id: string) => void>>;
    type Output = Assert<Equal<ReturnType<typeof ensureDismissible>, void>>;
    const harmless: OnDismiss = (id: string) => id.length;
  `, `
    // @ts-expect-error Требуется boolean
    ensureDismissible('false');
    // @ts-expect-error id обработчика должен быть строкой
    const other: OnDismiss = (id: number) => id;
  `, {
    entry: "(() => { try { return __lab.__frontendLab_ensureDismissible(allowed); } catch (error) { return error instanceof Error ? error.message : false; } })()",
    cases: [
      { inputs: { allowed: true }, expected: undefined },
      { inputs: { allowed: false }, expected: "Закрытие недоступно" },
    ],
  }),
  "ts-flow-format-coupon": checked(["couponCode"], "Параметр допускает все три варианта", `
    type Input = Assert<Equal<Parameters<typeof couponCode>, [string | number | null]>>;
    type Output = Assert<Equal<ReturnType<typeof couponCode>, string | null>>;
  `, `
    // @ts-expect-error Boolean не является кодом
    couponCode(false);
  `, {
    entry: "__lab.__frontendLab_couponCode(input)",
    cases: [
      { inputs: { input: " abc " }, expected: "ABC" },
      { inputs: { input: "   " }, expected: "" },
      { inputs: { input: 0 }, expected: "0" },
      { inputs: { input: -7 }, expected: "-7" },
      { inputs: { input: null }, expected: null },
    ],
  }),
  "ts-flow-list-count": checked(["SearchState", "resultCount"], "Состояния сохраняют связь статуса и данных", `
    const a: SearchState = { kind: 'ready', items: [] };
    const b: SearchState = { kind: 'pending', progress: 10 };
    type Tag = Assert<Equal<SearchState['kind'], 'ready' | 'pending'>>;
    type Output = Assert<Equal<ReturnType<typeof resultCount>, number | null>>;
  `, `
    // @ts-expect-error У ready обязательны items
    resultCount({ kind: 'ready', progress: 99 });
    // @ts-expect-error У pending обязателен progress
    const invalid: SearchState = { kind: 'pending' };
  `, {
    entry: "__lab.__frontendLab_resultCount(state)",
    cases: [
      { inputs: { state: { kind: "ready", items: [] } }, expected: 0 },
      { inputs: { state: { kind: "ready", items: ["a", "b"] } }, expected: 2 },
      { inputs: { state: { kind: "pending", progress: 0 } }, expected: null },
      { inputs: { state: { kind: "pending", progress: 100 } }, expected: null },
    ],
  }),
  "ts-guard-badge": checked(["Badge", "isBadge"], "Предикат точно сужает известный вход unknown", `
    type Input = Assert<Equal<Parameters<typeof isBadge>, [unknown]>>;
    type Code = Assert<Equal<Badge['code'], string>>;
    type Priority = Assert<Equal<Badge['priority'], number>>;
    function verify(value: unknown) {
      if (isBadge(value)) { type Exact = Assert<Equal<typeof value, Badge>>; return value.priority }
    }
  `, `
    function invalid(value: unknown) {
      if (isBadge(value)) return value.code;
      // @ts-expect-error У unknown нет доступного поля
      return value.code;
    }
  `, {
    entry: "__lab.__frontendLab_isBadge(value)",
    cases: [
      { inputs: { value: { code: "", priority: 0 } }, expected: true },
      { inputs: { value: { code: "urgent", priority: -1 } }, expected: true },
      { inputs: { value: null }, expected: false },
      { inputs: { value: "urgent" }, expected: false },
      { inputs: { value: { priority: 1 } }, expected: false },
      { inputs: { value: { code: "x", priority: "1" } }, expected: false },
      { inputs: { value: { code: false, priority: 1 } }, expected: false },
    ],
  }),
  "ts-guard-string-list": checked(["isStringList"], "Истинная ветка содержит массив строк", `
    type Input = Assert<Equal<Parameters<typeof isStringList>, [unknown]>>;
    function verify(value: unknown) {
      if (isStringList(value)) { type Exact = Assert<Equal<typeof value, string[]>>; return value.join(','); }
    }
  `, `
    function invalid(value: unknown) {
      if (isStringList(value)) return value.join(',');
      // @ts-expect-error Вне ветки тип остаётся неизвестным
      return value.join(',');
    }
  `, {
    entry: "__lab.__frontendLab_isStringList(sparse ? Array(1) : value)",
    cases: [
      { inputs: { value: [], sparse: false }, expected: true },
      { inputs: { value: ["", "a", "a"], sparse: false }, expected: true },
      { inputs: { value: ["a", false], sparse: false }, expected: false },
      { inputs: { value: { length: 0 }, sparse: false }, expected: false },
      { inputs: { value: "a", sparse: false }, expected: false },
      { inputs: { value: null, sparse: false }, expected: false },
      { inputs: { value: null, sparse: true }, expected: false },
    ],
  }),
  "ts-constraint-item-by-id": checked(["findById"], "Поиск сохраняет конкретные поля записи", `
    const rows: readonly {id:number; title:string}[] = [{ id: 1, title: 'HTML' }];
    const item = findById(rows, 1);
    type Result = Assert<Equal<typeof item, { id: number; title: string } | undefined>>;
    const other = findById([{id: 2, pinned: true}], 2);
    type Other = Assert<Equal<typeof other, { id: number; pinned: boolean } | undefined>>;
  `, `
    // @ts-expect-error id записи должен быть числовым
    findById([{ id: '1' }], 1);
    // @ts-expect-error Поисковый ключ должен быть числовым
    findById([{ id: 1 }], '1');
  `, {
    entry: "__lab.__frontendLab_findById(rows, id)",
    preserveInputs: true,
    cases: [
      { inputs: { rows: [], id: 0 }, expected: undefined },
      { inputs: { rows: [{ id: 0, title: "CSS" }, { id: 0, title: "HTML" }], id: 0 }, expected: { id: 0, title: "CSS" } },
      { inputs: { rows: [{ id: 5, pinned: false }], id: 5 }, expected: { id: 5, pinned: false } },
      { inputs: { rows: [{ id: 1 }], id: 2 }, expected: undefined },
    ],
  }),
  "ts-constraint-default-row": checked(["firstOrCreate"], "Фабрика и список связаны общим типом записи", `
    interface Row { key: string; rank: number }
    const rows: readonly Row[] = [{ key: 'a', rank: 1 }];
    const value = firstOrCreate(rows, () => ({ key: 'b', rank: 0 }));
    type Result = Assert<Equal<typeof value, Row>>;
    const other = firstOrCreate([], () => ({ key: '', title: 'Курс' }));
    type Other = Assert<Equal<typeof other, { key: string; title: string }>>;
  `, `
    // @ts-expect-error Числовой ключ не удовлетворяет ограничению
    firstOrCreate([{ key: 1 }], () => ({ key: 2 }));
    // @ts-expect-error Фабрика должна вернуть полную форму Row
    firstOrCreate<{ key: string; rank: number }>([], () => ({ key: '' }));
  `, {
    entry: "(() => { let calls = 0; const result = __lab.__frontendLab_firstOrCreate(rows, () => { calls++; return fallback; }); return { result, calls }; })()",
    preserveInputs: true,
    cases: [
      { inputs: { rows: [], fallback: { key: "", rank: 0 } }, expected: { result: { key: "", rank: 0 }, calls: 1 } },
      { inputs: { rows: [{ key: "a", rank: 1 }, { key: "b", rank: 2 }], fallback: { key: "fallback", rank: -1 } }, expected: { result: { key: "a", rank: 1 }, calls: 0 } },
    ],
  }),
  "ts-query-settings-value": checked(["readSetting"], "Результат зависит от переданного ключа", `
    const settings = { columns: 4, compact: true, bounds: { left: 0 } };
    const cols = readSetting(settings, 'columns');
    const compact = readSetting(settings, 'compact');
    const bounds = readSetting(settings, 'bounds');
    type Cols = Assert<Equal<typeof cols, number>>;
    type Flag = Assert<Equal<typeof compact, boolean>>;
    type Bounds = Assert<Equal<typeof bounds, { left: number }>>;
  `, `
    // @ts-expect-error Ключа theme нет в этом объекте
    readSetting({ compact: true }, 'theme');
    // @ts-expect-error У null нельзя прочитать указанное свойство
    readSetting(null, 'compact');
  `, {
    entry: "__lab.__frontendLab_readSetting(settings, key)",
    cases: [
      { inputs: { settings: { columns: 0, compact: true }, key: "columns" }, expected: 0 },
      { inputs: { settings: { columns: 2, compact: false }, key: "compact" }, expected: false },
      { inputs: { settings: { bounds: { left: 0 } }, key: "bounds" }, expected: { left: 0 } },
      { inputs: { settings: { "": "" }, key: "" }, expected: "" },
    ],
  }),
  "ts-query-response-row": checked(["ApiResponse", "ApiRow", "RowStatus"], "Производные формы соответствуют схеме ответа", `
    type Row = Assert<Equal<ApiRow, ApiResponse['rows'][number]>>;
    type Status = Assert<Equal<RowStatus, 'ready' | 'hidden'>>;
    type Each = Assert<Equal<ApiRow['status'], RowStatus>>;
    type Id = Assert<Equal<ApiRow['id'], number>>;
    type Count = Assert<Equal<ApiResponse['total'], number>>;
    const empty: ApiResponse = { rows: [], total: 0 };
  `, `
    // @ts-expect-error Состояние archived не поддерживается
    const archived: RowStatus = 'archived';
    // @ts-expect-error У строки обязательный id
    const incomplete: ApiRow = { status: 'ready' };
  `),
  "ts-utility-public-tile": checked(["Tile", "PublicTile", "exposeTile"], "Публичная форма содержит только разрешённые поля", `
    type Keys = Assert<Equal<keyof PublicTile, 'id' | 'title'>>;
    type Note = Assert<Equal<Tile['internalNote'], string>>;
    type Id = Assert<Equal<PublicTile['id'], number>>;
    type Title = Assert<Equal<PublicTile['title'], string>>;
    type Output = Assert<Equal<ReturnType<typeof exposeTile>, PublicTile>>;
  `, `
    // @ts-expect-error У исходной карточки обязательна служебная пометка
    exposeTile({ id: 1, title: '' });
    // @ts-expect-error Публичная карточка не объявляет пометку
    const data: PublicTile = { id: 1, title: '', internalNote: '' };
  `, {
    entry: "__lab.__frontendLab_exposeTile(tile)",
    preserveInputs: true,
    freshResult: "shallow",
    cases: [
      { inputs: { tile: { id: 0, title: "", internalNote: "черновик" } }, expected: { id: 0, title: "" } },
      { inputs: { tile: { id: 2, title: "Курс", internalNote: "", extra: "отладка" } }, expected: { id: 2, title: "Курс" } },
    ],
  }),
  "ts-utility-status-labels": checked(["LoadStatus", "labels"], "Словарь закрывает все статусы и доступен на чтение", `
    type Status = Assert<Equal<LoadStatus, 'pending' | 'done' | 'failed'>>;
    type Keys = Assert<Equal<keyof typeof labels, LoadStatus>>;
    const view: Readonly<Record<LoadStatus, string>> = labels;
  `, `
    // @ts-expect-error Запись запрещена
    labels.done = 'Готово';
    // @ts-expect-error Все три поля обязательны
    const partial: typeof labels = { done: 'Готово', failed: 'Ошибка' };
  `, {
    entry: "__lab.__frontendLab_labels[status]",
    cases: [
      { inputs: { status: "pending" }, expected: "Загрузка" },
      { inputs: { status: "done" }, expected: "Готово" },
      { inputs: { status: "failed" }, expected: "Ошибка" },
    ],
  }),
  "ts-assertion-widget-config": checked(["WidgetConfig", "widgets"], "Конкретные ключи и литералы не потеряны", `
    type Keys = Assert<Equal<keyof typeof widgets, 'recap' | 'sync'>>;
    type Scope = Assert<Equal<WidgetConfig['scope'], 'guest' | 'member'>>;
    type Flags = Assert<Equal<WidgetConfig['enabled'], boolean>>;
    type Recap = Assert<Equal<typeof widgets.recap.scope, 'guest'>>;
    type RecapEnabled = Assert<Equal<typeof widgets.recap.enabled, true>>;
    type Sync = Assert<Equal<typeof widgets.sync.scope, 'member'>>;
    type SyncEnabled = Assert<Equal<typeof widgets.sync.enabled, false>>;
    const check: Record<string, WidgetConfig> = widgets;
  `, `
    // @ts-expect-error В конфигурации разрешены только известные области
    const invalid: WidgetConfig = { enabled: false, scope: 'admin' };
  `, undefined, "except-const"),
  "ts-assertion-safe-title": checked(["readTitle"], "Вход остаётся unknown до проверки", `
    type Input = Assert<Equal<Parameters<typeof readTitle>, [unknown]>>;
    type Output = Assert<Equal<ReturnType<typeof readTitle>, string>>;
  `, `
    // @ts-expect-error Вход нужно явно передать
    readTitle();
  `, {
    entry: "__lab.__frontendLab_readTitle(input)",
    cases: [
      { inputs: { input: { title: "" } }, expected: "" },
      { inputs: { input: { title: "CSS", count: 0 } }, expected: "CSS" },
      { inputs: { input: null }, expected: "Без названия" },
      { inputs: { input: "CSS" }, expected: "Без названия" },
      { inputs: { input: { title: 10 } }, expected: "Без названия" },
      { inputs: { input: {  } }, expected: "Без названия" },
    ],
  }),
  "ts-api-decode-count": checked(["CountResult", "decodeCount"], "У результата есть три формы с точным дискриминантом", `
    const count: CountResult = { kind: 'ready', count: 0 };
    const absent: CountResult = { kind: 'shape' };
    const failure: CountResult = { kind: 'parse' };
    type Tags = Assert<Equal<CountResult['kind'], 'ready' | 'shape' | 'parse'>>;
    type Input = Assert<Equal<Parameters<typeof decodeCount>, [string]>>;
    type Output = Assert<Equal<ReturnType<typeof decodeCount>, CountResult>>;
  `, `
    // @ts-expect-error У ready есть обязательный числовой счётчик
    const bad: CountResult = { kind: 'ready' };
    // @ts-expect-error JSON приходит в виде строки
    decodeCount({ count: 2 });
  `, {
    entry: "__lab.__frontendLab_decodeCount(raw)",
    cases: [
      { inputs: { raw: "{}" }, expected: { kind: "shape" } },
      { inputs: { raw: "{" }, expected: { kind: "parse" } },
      { inputs: { raw: "null" }, expected: { kind: "shape" } },
      { inputs: { raw: "{\"count\":0}" }, expected: { kind: "ready", count: 0 } },
      { inputs: { raw: "{\"count\":12,\"extra\":\"x\"}" }, expected: { kind: "ready", count: 12 } },
      { inputs: { raw: "{\"count\":-1}" }, expected: { kind: "shape" } },
      { inputs: { raw: "{\"count\":1.5}" }, expected: { kind: "shape" } },
      { inputs: { raw: "{\"count\":\"4\"}" }, expected: { kind: "shape" } },
    ],
  }),
  "ts-api-async-catalog": checked(["CaptionResult", "loadCaption"], "Промис возвращает одну из объявленных форм", `
    type Tags = Assert<Equal<CaptionResult['kind'], 'ready' | 'shape' | 'failed'>>;
    type Input = Assert<Equal<Parameters<typeof loadCaption>, [() => Promise<unknown>]>>;
    type Output = Assert<Equal<ReturnType<typeof loadCaption>, Promise<CaptionResult>>>;
    const ok: CaptionResult = { kind: 'ready', title: '' };
    const incorrect: CaptionResult = { kind: 'shape' };
    const failed: CaptionResult = { kind: 'failed', message: '' };
  `, `
    // @ts-expect-error Для failed нужно сообщение
    const bad: CaptionResult = { kind: 'failed' };
    // @ts-expect-error Источник должен быть асинхронным
    loadCaption(() => ({ title: 'CSS' }));
  `, {
    entry: "__lab.__frontendLab_loadCaption(() => status === 'error' ? Promise.reject(new Error('Сеть недоступна')) : status === 'foreign' ? Promise.reject('raw') : Promise.resolve(value))",
    promiseResult: true,
    cases: [
      { inputs: { status: "ready", value: { title: "" } }, expected: { kind: "ready", title: "" } },
      { inputs: { status: "ready", value: { title: "CSS", extra: 1 } }, expected: { kind: "ready", title: "CSS" } },
      { inputs: { status: "ready", value: { title: 0 } }, expected: { kind: "shape" } },
      { inputs: { status: "ready", value: null }, expected: { kind: "shape" } },
      { inputs: { status: "error", value: null }, expected: { kind: "failed", message: "Сеть недоступна" } },
      { inputs: { status: "foreign", value: null }, expected: { kind: "failed", message: "Запрос не выполнен" } },
    ],
  }),
}
