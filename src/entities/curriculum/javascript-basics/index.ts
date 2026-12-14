import { conditionals, conditionalTasks } from './conditionals'
import { coercion, coercionTasks } from './coercion'
import { dataTypes, dataTypeTasks } from './data-types'
import { operators, operatorTasks } from './operators'
import { variables, variableTasks } from './variables'
import { lesson as loops, tasks as loopsTasks } from './loops'
import { lesson as functions, tasks as functionsTasks } from './functions'
import { lesson as arrowFunctions, tasks as arrowFunctionsTasks } from './arrow-functions'
import { lesson as strings, tasks as stringsTasks } from './strings'
import { lesson as arrays, tasks as arraysTasks } from './arrays'
import { lesson as arrayMethods, tasks as arrayMethodsTasks } from './array-methods'
import { lesson as callbacks, tasks as callbacksTasks } from './callbacks'
import { lesson as map, tasks as mapTasks } from './map'
import { lesson as filter, tasks as filterTasks } from './filter'
import { lesson as find, tasks as findTasks } from './find'
import { lesson as someEvery, tasks as someEveryTasks } from './some-every'
import { lesson as reduce, tasks as reduceTasks } from './reduce'
import { lesson as sortForeach, tasks as sortForeachTasks } from './sort-foreach'
import { lesson as objects, tasks as objectsTasks } from './objects'
import { lesson as combinedPractice, tasks as combinedPracticeTasks } from './combined-practice'
import { numbersMath } from './numbers-math'
import { arrayInclusion } from './array-inclusion'
import { unpackData } from './unpack-data'
import { optionalDefaults } from './optional-defaults'
import { errorHandling } from './error-handling'
import { exercises } from './helpers'
import type { JavaScriptTopic } from '../javascript-expansion'

const topics: readonly JavaScriptTopic[] = [
  { lesson: variables, tasks: variableTasks }, { lesson: dataTypes, tasks: dataTypeTasks },
  { lesson: operators, tasks: operatorTasks }, { lesson: coercion, tasks: coercionTasks },
  { lesson: conditionals, tasks: conditionalTasks }, numbersMath,
  { lesson: loops, tasks: loopsTasks }, { lesson: functions, tasks: functionsTasks },
  { lesson: arrowFunctions, tasks: arrowFunctionsTasks }, { lesson: strings, tasks: stringsTasks },
  { lesson: arrays, tasks: arraysTasks }, { lesson: arrayMethods, tasks: arrayMethodsTasks },
  { lesson: objects, tasks: objectsTasks }, { lesson: callbacks, tasks: callbacksTasks },
  { lesson: map, tasks: mapTasks }, { lesson: filter, tasks: filterTasks },
  { lesson: find, tasks: findTasks }, { lesson: someEvery, tasks: someEveryTasks }, arrayInclusion,
  { lesson: reduce, tasks: reduceTasks }, { lesson: sortForeach, tasks: sortForeachTasks },
  unpackData, optionalDefaults, errorHandling, { lesson: combinedPractice, tasks: combinedPracticeTasks },
]

export const javascriptTopics = topics.map(({ lesson }, index) => ({ ...lesson, order: index + 1 }))
export const javascriptTasks = topics.flatMap(({ lesson, tasks }) => exercises(lesson.id, tasks))
