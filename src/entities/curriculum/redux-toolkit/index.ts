import { attachExercises } from '../material'
import * as storeSlices from './store-slices'
import * as reactReduxTypes from './react-redux-types'
import * as asyncThunks from './async-thunks'
import * as rtkQuery from './rtk-query'

const topics = [storeSlices, reactReduxTypes, asyncThunks, rtkQuery]
export const reduxLessons = topics.map(({ lesson }) => lesson)
export const reduxTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'redux-toolkit', lessonId: lesson.id }, tasks),
)
