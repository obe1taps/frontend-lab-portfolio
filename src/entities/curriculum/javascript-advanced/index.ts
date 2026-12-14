import { attachExercises } from '../material'
import * as scope from './scope-closures'
import * as context from './this-binding'
import * as destructuring from './destructuring'
import * as copying from './copy-and-access'
import * as collections from './set-map'
import * as prototypes from './prototypes-classes'
import * as promises from './promises-async'
import * as eventLoop from './event-loop-errors'
import * as dom from './dom-events'
import * as cadence from './debounce-throttle'
import * as modules from './modules-json'
import { closuresInState } from './closures-in-state'
import { immutableUpdates } from './immutable-updates'
import { weakCollections } from './weak-collections'
import { iteratorsGenerators } from './iterators-generators'
import { asyncRecovery } from './async-recovery'
import { promiseCombinators } from './promise-combinators'
import { microtaskOrder } from './microtask-order'
import { domUpdates } from './dom-updates'
import { eventRouting } from './event-routing'
import { listenerLifecycle } from './listener-lifecycle'
import { moduleBoundaries } from './module-boundaries'
import type { JavaScriptTopic } from '../javascript-expansion'

const topics: readonly JavaScriptTopic[] = [
  scope, closuresInState, context, destructuring, copying, immutableUpdates, collections, weakCollections,
  iteratorsGenerators, prototypes, promises, asyncRecovery, promiseCombinators, eventLoop, microtaskOrder,
  domUpdates, dom, eventRouting, cadence, listenerLifecycle, modules, moduleBoundaries,
]
export const javascriptAdvancedId = 'javascript-advanced'
export const javascriptAdvancedLessons = topics.map(({ lesson }, index) => ({ ...lesson, order: index + 1 }))
export const javascriptAdvancedTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: javascriptAdvancedId, lessonId: lesson.id }, tasks),
)
