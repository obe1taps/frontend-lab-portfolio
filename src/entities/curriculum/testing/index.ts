import { attachExercises } from '../material'
import * as testBasics from './test-basics'
import * as mocksAsync from './mocks-async'
import * as reactTestingLibrary from './react-testing-library'
import * as playwright from './playwright'

const topics = [testBasics, mocksAsync, reactTestingLibrary, playwright]
export const testingLessons = topics.map(({ lesson }) => lesson)
export const testingTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'testing', lessonId: lesson.id }, tasks),
)
