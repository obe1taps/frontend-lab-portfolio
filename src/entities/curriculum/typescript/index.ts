import { attachExercises } from '../material'
import * as basics from './basics'
import * as objects from './objects-unions'
import * as functions from './functions'
import * as generics from './generics-utilities'
import * as narrowing from './narrowing-api'
import * as react from './react-types'
import * as arrays from './arrays-tuples'
import * as aliases from './aliases-interfaces'
import * as unions from './union-intersection-types'
import * as literals from './literal-const-types'
import * as optional from './optional-readonly'
import * as special from './special-types'
import * as flow from './flow-narrowing'
import * as guards from './type-guard-functions'
import * as constraints from './generic-constraints'
import * as queries from './type-queries'
import * as utilities from './utility-type-operations'
import * as assertions from './assertions-satisfies'

const topics = [
  basics, arrays, objects, functions, aliases, unions, literals, optional, special,
  flow, guards, generics, constraints, queries, utilities, assertions, narrowing, react,
]
export const typescriptLessons = topics.map(({ lesson }, index) => ({ ...lesson, order: index + 1 }))
export const typescriptTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'typescript', lessonId: lesson.id }, tasks),
)
