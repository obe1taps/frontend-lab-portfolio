import { loadFrameworkLibraries } from './framework-libs'
import type { FrameworkProfile } from './protocol'

const dom = import.meta.glob<string>('/node_modules/typescript/lib/lib.dom{,.iterable}.d.ts', { query: '?raw', import: 'default' })

export async function loadCompilerLibraries(profile: FrameworkProfile) {
  const [packages, browserTypes] = await Promise.all([
    loadFrameworkLibraries(profile),
    Promise.all(Object.entries(dom).map(async ([path, load]) => [`/lib/${path.split('/').at(-1)}`, await load()] as const)),
  ])
  return new Map([...packages, ...browserTypes])
}
