export type Snapshot = ['undefined' | 'null' | 'limited' | 'hole'] | ['string' | 'number' | 'other', string]
  | ['boolean', boolean] | ['array', Snapshot[]] | ['object', [string, Snapshot][]]

// Serialized and evaluated inside the guest. Never call this on a guest object in the host.
export const guestSnapshot = `(() => {
  const keys = Object.keys, slice = Function.call.bind(String.prototype.slice)
  const stringify = JSON.stringify, isArray = Array.isArray, is = Object.is
  const proto = Object.getPrototypeOf, objectProto = Object.prototype
  const own = Object.getOwnPropertyDescriptor, str = String
  return value => {
    let budget = 120
    const walk = (v, depth) => {
      if (--budget < 0 || depth > 7) return ['limited']
      if (v === null) return ['null']
      if (v === undefined) return ['undefined']
      if (typeof v === 'string') return v.length <= 512 ? ['string', v] : ['other', slice(v, 0, 512) + '…']
      if (typeof v === 'number') return ['number', is(v, -0) ? '-0' : str(v)]
      if (typeof v === 'boolean') return ['boolean', v]
      if (typeof v !== 'object') return ['other', '[' + typeof v + ']']
      if (isArray(v)) {
        if (v.length > 50) return ['limited']
        const entries = []
        for (let i = 0; i < v.length; i++) entries[i] = own(v, i) ? visit(v, i, depth) : ['hole']
        return ['array', entries]
      }
      const p = proto(v)
      if (p !== null && p !== objectProto) return ['other', '[объект специального типа]']
      const names = keys(v).sort()
      if (names.length > 50) return ['limited']
      const entries = []
      for (let i = 0; i < names.length; i++) {
        const name = names[i]
        if (name.length > 160) return ['limited']
        entries[i] = [name, visit(v, name, depth)]
      }
      return ['object', entries]
    }
    const visit = (object, key, depth) => {
      const prop = own(object, key)
      if (prop && !('value' in prop)) return ['other', '[свойство с аксессором]']
      return walk(prop ? prop.value : undefined, depth + 1)
    }
    const result = stringify(walk(value, 0))
    return typeof result === 'string' && result.length <= 12_000 ? result : '["limited"]'
  }
})()`

export function formatSnapshot(snapshot: Snapshot): string {
  switch (snapshot[0]) {
    case 'limited': return '[ограничение вывода]'
    case 'hole': return '[пустой слот]'
    case 'undefined': return 'undefined'
    case 'null': return 'null'
    case 'string': return JSON.stringify(snapshot[1])
    case 'number':
    case 'boolean':
    case 'other': return String(snapshot[1])
    case 'array': return `[${snapshot[1].map(formatSnapshot).join(', ')}]`
    case 'object': return `{ ${snapshot[1].map(([key, value]) => `${JSON.stringify(key)}: ${formatSnapshot(value)}`).join(', ')} }`
  }
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

function sameJsonValue(left: JsonValue, right: JsonValue): boolean {
  if (left === right) return true
  if (left === null || right === null || typeof left !== 'object' || typeof right !== 'object') return false
  if (Array.isArray(left)) {
    return Array.isArray(right) && left.length === right.length && left.every((value, index) => sameJsonValue(value, right[index]!))
  }
  if (Array.isArray(right)) return false
  const keys = Object.keys(left)
  return keys.length === Object.keys(right).length
    && keys.every((key) => Object.hasOwn(right, key) && sameJsonValue(left[key]!, right[key]!))
}

export function equalJsonText(actual: Snapshot, expected: Snapshot) {
  if (actual[0] !== 'string' || expected[0] !== 'string') return false
  try {
    return sameJsonValue(JSON.parse(actual[1]) as JsonValue, JSON.parse(expected[1]) as JsonValue)
  } catch {
    return false
  }
}
