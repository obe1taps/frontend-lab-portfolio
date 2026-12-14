import { attachExercises } from '../material'
import * as components from './components'
import * as conditionalLists from './conditional-lists'
import * as stateEvents from './state-events'
import * as effectsRefs from './effects-refs'
import * as contextHooks from './context-hooks'
import * as memoRender from './memo-render'
import * as forms from './forms'
import * as routingApi from './routing-api'

const topics = [components, conditionalLists, stateEvents, effectsRefs, contextHooks, memoRender, forms, routingApi]
export const reactLessons = topics.map(({ lesson }) => lesson)
export const reactTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'react', lessonId: lesson.id }, tasks),
)
