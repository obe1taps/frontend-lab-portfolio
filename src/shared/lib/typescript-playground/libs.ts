const sources = import.meta.glob<string>([
  '/node_modules/typescript/lib/lib.es5.d.ts',
  '/node_modules/typescript/lib/lib.es20{15,16,17,18,19,20,21,22}*.d.ts',
  '/node_modules/typescript/lib/lib.decorators*.d.ts',
  '!/node_modules/typescript/lib/*.full.d.ts',
], { eager: true, query: '?raw', import: 'default' })

export const libraries = new Map(Object.entries(sources).map(([path, source]) => [
  `/lib/${path.slice(path.lastIndexOf('/') + 1)}`, source,
]))
