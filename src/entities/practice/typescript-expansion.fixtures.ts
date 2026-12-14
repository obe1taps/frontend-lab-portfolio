// Each pair contains another valid implementation and a plausible invalid one.
export const expansionSubmissions: Readonly<Record<string, readonly [alternative: string, invalid: string]>> = {
  "ts-arrays-first": [
    "const firstLabel = (labels: readonly string[]): string => labels.length === 0 ? 'Нет подписи' : labels[0]",
    "function firstLabel(labels: readonly string[]): string { return labels[0] || 'Нет подписи' }",
  ],
  "ts-arrays-coordinate": [
    "type Coordinate = Readonly<[number, number]>;\nconst moveRight = (point: Coordinate, delta: number): Coordinate => [delta + point[0], point[1]];",
    "type Coordinate = readonly [number, number]; function moveRight(point: Coordinate, delta: number): Coordinate { return [point[0], point[1] + delta] }",
  ],
  "ts-alias-panel-key": [
    "type PanelKey = keyof { account: 1; notifications: 1 }; const initialPanel: 'account' = 'account';",
    "type PanelKey = string; const initialPanel = 'account';",
  ],
  "ts-alias-selectable-row": [
    "type BaseRow = {id:number;title:string}; type SelectableRow = BaseRow & {selected:boolean};\nconst visibleTitle = ({title, selected}: SelectableRow): string => (selected ? 'Выбрано: ' : '') + title;",
    "interface BaseRow {id:number;title:string} interface SelectableRow extends BaseRow {selected:boolean} const visibleTitle = (row: SelectableRow): string => row.title;",
  ],
  "ts-union-delivery-state": [
    "type Delivery = {status:'loading'} | {status:'ready';days:number} | {status:'failed';message:string};\nconst deliveryLabel = (value: Delivery): string => value.status === 'ready' ? 'Доставка: ' + value.days : value.status === 'failed' ? value.message : 'Загрузка';",
    "type Delivery = {status:'loading'} | {status:'ready';days:number} | {status:'failed';message:string}; const deliveryLabel = (value: Delivery): string => value.status === 'ready' ? 'Доставка: ' + (value.days || 1) : value.status === 'failed' ? value.message : 'Загрузка';",
  ],
  "ts-union-annotated-card": [
    "interface AnnotatedCard { id:number; title:string; note:string|null }\nconst hasNote = ({note}: AnnotatedCard): boolean => typeof note === 'string';",
    "type AnnotatedCard = {id:number;title:string;note:string|null}; const hasNote = (card: AnnotatedCard): boolean => Boolean(card.note);",
  ],
  "ts-literal-dashboard-views": [
    "const views: readonly ['grid', 'list', 'table'] = ['grid','list','table'];\ntype View = (typeof views)[0 | 1 | 2];",
    "const views = ['list','grid','table'] as const; type View = (typeof views)[number];",
  ],
  "ts-literal-alert-tone": [
    "type Tone = 'error' | 'info';\nconst names: Record<Tone, string> = { error:'Ошибка', info:'Информация' };\nconst toneLabel = (tone: Tone): string => names[tone];",
    "type Tone = 'error' | 'info'; const toneLabel = (_tone: Tone): string => 'Информация';",
  ],
  "ts-optional-page-limit": [
    "interface Query {term:string;limit?:number}\nfunction pageLimit({limit = 20}: Query): number { return limit }",
    "type Query = {term:string;limit?:number}; const pageLimit = ({limit}: Query): number => limit || 20;",
  ],
  "ts-readonly-tags-summary": [
    "interface TagView { readonly tags: ReadonlyArray<string> }\nconst tagSummary = ({ tags }: TagView): string => tags.length === 0 ? 'Без тегов' : tags.join(' · ');",
    "type TagView = {readonly tags:readonly string[]}; const tagSummary = ({tags}: TagView): string => tags.join(' · ') || 'Без тегов';",
  ],
  "ts-special-count-input": [
    "const readCount = (value: unknown): number | null => {\n if (typeof value !== 'number' || !Number.isFinite(value)) return null;\n return value;\n};",
    "function readCount(input: unknown): number | null { return typeof input === 'number' ? input : null }",
  ],
  "ts-special-action": [
    "interface OnDismiss { (id: string): void }\nconst ensureDismissible = (allowed: boolean): void => { if (allowed) return; throw new Error('Закрытие недоступно'); };",
    "type OnDismiss = (id:string) => void; function ensureDismissible(allowed:boolean):void { if (!allowed) throw new Error('Ошибка') }",
  ],
  "ts-flow-format-coupon": [
    "const couponCode = (input: string | number | null): string | null => {\n if (typeof input === 'string') return input.trim().toUpperCase();\n if (typeof input === 'number') return String(input);\n return null;\n};",
    "function couponCode(input: string | number | null): string | null { return input ? String(input).trim().toUpperCase() : null }",
  ],
  "ts-flow-list-count": [
    "interface Ready {kind:'ready';items:string[]} interface Pending {kind:'pending';progress:number}\ntype SearchState = Ready | Pending;\nfunction resultCount(state: SearchState): number | null { if ('items' in state) return state.items.length; return null }",
    "type SearchState = {kind:'ready';items:string[]} | {kind:'pending';progress:number}; const resultCount = (state: SearchState): number | null => state.kind === 'ready' ? state.items.length : state.progress;",
  ],
  "ts-guard-badge": [
    "interface Badge { code: string; priority: number }\nconst isBadge = (value: unknown): value is Badge => {\n if (!value || typeof value !== 'object') return false;\n return 'code' in value && 'priority' in value && typeof value.code === 'string' && typeof value.priority === 'number';\n};",
    "type Badge = {code:string;priority:number}; const isBadge = (value: unknown): value is Badge => !!value;",
  ],
  "ts-guard-string-list": [
    "function isStringList(value: unknown): value is string[] {\n if (!Array.isArray(value)) return false;\n for (const element of value) if (typeof element !== 'string') return false;\n return true;\n}",
    "function isStringList(value: unknown): value is string[] { return Array.isArray(value) }",
  ],
  "ts-constraint-item-by-id": [
    "const findById = <T extends {id:number}>(rows: readonly T[], id: number): T | undefined => {\n for (const row of rows) if (row.id === id) return row;\n return undefined;\n};",
    "function findById<T extends { id: number }>(rows: readonly T[], id: number): T | undefined { return rows.filter(row => row.id === id).at(-1) }",
  ],
  "ts-constraint-default-row": [
    "function firstOrCreate<T extends { key: string }>(rows: readonly T[], create: () => T): T {\n if (rows.length === 0) return create();\n return rows[0];\n}",
    "function firstOrCreate<T extends {key:string}>(rows: readonly T[], create: () => T): T { const backup = create(); return rows[0] ?? backup; }",
  ],
  "ts-query-settings-value": [
    "function readSetting<T extends object, K extends keyof T>(settings: T, key: K) {\n const value = settings[key];\n return value;\n}",
    "function readSetting<T extends object, K extends keyof T>(settings: T, key: K): T[K] { if (typeof settings[key] === 'boolean') throw new Error('Unsupported'); return settings[key]; }",
  ],
  "ts-query-response-row": [
    "interface ApiResponse { rows: Array<{id:number;status:'hidden'|'ready'}>; total:number }\ntype ApiRow = ApiResponse['rows'][number]; type RowStatus = ApiResponse['rows'][number]['status'];",
    "type ApiResponse = {rows:{id:number;status:string}[];total:number}; type ApiRow = ApiResponse['rows'][number]; type RowStatus = ApiRow['status'];",
  ],
  "ts-utility-public-tile": [
    "type Tile = {id:number;title:string;internalNote:string}\ntype PublicTile = Omit<Tile, 'internalNote'>;\nconst exposeTile = ({id, title}: Tile): PublicTile => ({title, id});",
    "type Tile = {id:number;title:string;internalNote:string}; type PublicTile = Pick<Tile,'id'|'title'>; const exposeTile = (tile: Tile): PublicTile => tile;",
  ],
  "ts-utility-status-labels": [
    "type LoadStatus = keyof {pending: 1; done: 1; failed: 1}\nconst labels: { readonly [S in LoadStatus]: string } = {failed:'Ошибка', done:'Готово', pending:'Загрузка'};",
    "type LoadStatus = 'pending' | 'done' | 'failed'; const labels: Readonly<Record<LoadStatus,string>> = {pending:'Ошибка',done:'Готово',failed:'Загрузка'};",
  ],
  "ts-assertion-widget-config": [
    "interface WidgetConfig { enabled: boolean; scope: 'guest' | 'member' }\nconst widgets = { recap: { enabled: true, scope: 'guest' }, sync: { enabled: false, scope: 'member' } } satisfies Record<string, WidgetConfig>;",
    "type WidgetConfig = { enabled: boolean; scope: 'guest' | 'member' }; const widgets: Record<string, WidgetConfig> = { recap: { enabled: true, scope: 'guest' }, sync: { enabled: false, scope: 'member' } };",
  ],
  "ts-assertion-safe-title": [
    "function readTitle(input: unknown): string {\n if (input && typeof input === 'object' && 'title' in input && typeof input.title === 'string') return input.title;\n return 'Без названия';\n}",
    "function readTitle(input: unknown): string { return typeof input === 'object' && input !== null && 'title' in input && typeof input.title === 'string' && input.title ? input.title : 'Без названия' }",
  ],
  "ts-api-decode-count": [
    "type CountResult = {kind:'ready';count:number} | {kind:'shape'} | {kind:'parse'};\nfunction decodeCount(raw: string): CountResult {\n try {\n   const value: unknown = JSON.parse(raw);\n   if (!value || typeof value !== 'object' || !('count' in value)) return {kind:'shape'};\n   const count = value.count;\n   return typeof count === 'number' && Number.isInteger(count) && count >= 0 ? {kind:'ready',count} : {kind:'shape'};\n } catch { return {kind:'parse'}; }\n}",
    "type CountResult = {kind:'ready';count:number} | {kind:'shape'} | {kind:'parse'}; function decodeCount(raw:string): CountResult { try { const data: unknown = JSON.parse(raw); if (data && typeof data === 'object' && 'count' in data && typeof data.count === 'number') return {kind:'ready', count:data.count}; return {kind:'shape'}; } catch { return {kind:'parse'}; } }",
  ],
  "ts-api-async-catalog": [
    "type CaptionResult = {kind:'ready';title:string} | {kind:'shape'} | {kind:'failed';message:string};\nconst loadCaption = (read: () => Promise<unknown>): Promise<CaptionResult> => read().then(\n (data): CaptionResult => data && typeof data === 'object' && 'title' in data && typeof data.title === 'string'\n   ? {kind:'ready',title:data.title} : {kind:'shape'},\n (error: unknown): CaptionResult => ({kind:'failed',message:error instanceof Error ? error.message : 'Запрос не выполнен'}),\n);",
    "type CaptionResult = {kind:'ready';title:string} | {kind:'shape'} | {kind:'failed';message:string}; async function loadCaption(read: () => Promise<unknown>): Promise<CaptionResult> { try { const input = await read(); if (input && typeof input === 'object' && 'title' in input && typeof input.title === 'string') return {kind:'ready',title:input.title}; return {kind:'shape'}; } catch { return {kind:'shape'}; } }",
  ],
}
