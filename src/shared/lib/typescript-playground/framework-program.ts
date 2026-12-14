import type { FrameworkProfile } from './protocol'

export const frameworkFile = /^[a-zA-Z][a-zA-Z0-9-]*\.(tsx?|jsx)$/
export const localModule = /^\.\/([a-zA-Z][a-zA-Z0-9-]*)(?:\.(?:tsx?|jsx?))?$/

const packages = {
  react: { react: '__labPackages.react', 'react/jsx-runtime': '__labPackages.jsxRuntime' },
  redux: { '@reduxjs/toolkit': '__labPackages' },
}

export function supportsRuntimeImport(profile: FrameworkProfile, name: string) {
  return localModule.test(name) || Object.hasOwn(packages[profile], name)
}

export function frameworkProgram(emitted: ReadonlyMap<string, string>, entryFile: string, profile: FrameworkProfile) {
  const packageTable = Object.entries(packages[profile]).map(([name, value]) => `${JSON.stringify(name)}: ${value}`)
  const modules = [...emitted].filter(([path]) => /^\/out\/[a-zA-Z][a-zA-Z0-9-]*\.js$/.test(path)).map(([path, source]) =>
    `${JSON.stringify(path.slice(5, -3))}: function (module, exports, require) {\n${source}\n}`)
  return `const __lab = (() => {
    const modules = { ${modules.join(',\n')} };
    const packages = { ${packageTable.join(', ')} };
    const cache = Object.create(null);
    function load(name) {
      if (Object.hasOwn(packages, name)) return packages[name];
      if (name.startsWith('./')) name = name.slice(2).replace(/\\.(?:tsx?|jsx?)$/, '');
      else throw new Error('Импорт недоступен: ' + name);
      if (!Object.hasOwn(modules, name)) throw new Error('Файл не найден: ' + name);
      if (Object.hasOwn(cache, name)) return cache[name].exports;
      const module = cache[name] = { exports: {} };
      modules[name](module, module.exports, load);
      return module.exports;
    }
    return load(${JSON.stringify('./' + entryFile)});
  })();`
}
