import type { FrameworkProfile } from './protocol'

export const frameworkModules: Readonly<Record<string, string>> = {
  react: '/node_modules/@types/react/index.d.ts',
  'react/jsx-runtime': '/node_modules/@types/react/jsx-runtime.d.ts',
  'react-dom': '/node_modules/@types/react-dom/index.d.ts',
  'react-dom/client': '/node_modules/@types/react-dom/client.d.ts',
  'react-dom/server': '/node_modules/@types/react-dom/server.d.ts',
  csstype: '/node_modules/csstype/index.d.ts',
  '@reduxjs/toolkit': '/node_modules/@reduxjs/toolkit/dist/index.d.ts',
  redux: '/node_modules/redux/dist/redux.d.ts',
  immer: '/node_modules/immer/dist/immer.d.ts',
  reselect: '/node_modules/reselect/dist/reselect.d.ts',
  'redux-thunk': '/node_modules/redux-thunk/dist/redux-thunk.d.ts',
  'react-redux': '/node_modules/react-redux/dist/react-redux.d.ts',
}

const reactTypes = import.meta.glob<string>([
  '/node_modules/@types/react/{index,global,jsx-runtime}.d.ts',
  '/node_modules/@types/react-dom/{index,client,server,static}.d.ts',
  '/node_modules/csstype/index.d.ts',
], { query: '?raw', import: 'default' })

const reduxTypes = import.meta.glob<string>([
  '/node_modules/@reduxjs/toolkit/dist/{index.d.ts,uncheckedindexed.ts}',
  '/node_modules/redux/dist/redux.d.ts',
  '/node_modules/immer/dist/immer.d.ts',
  '/node_modules/reselect/dist/reselect.d.ts',
  '/node_modules/redux-thunk/dist/redux-thunk.d.ts',
  '/node_modules/react-redux/dist/react-redux.d.ts',
], { query: '?raw', import: 'default' })

export async function loadFrameworkLibraries(profile: FrameworkProfile) {
  const files = profile === 'react' ? reactTypes : { ...reactTypes, ...reduxTypes }
  return new Map(await Promise.all(Object.entries(files).map(async ([path, load]) => [path, await load()] as const)))
}
