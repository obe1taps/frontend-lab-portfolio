import { attachExercises } from '../material'
import * as network from './network'
import * as httpMessages from './http-messages'
import * as restFetch from './rest-fetch'
import * as storage from './storage'
import * as accessSecurity from './access-security'
import * as rendering from './rendering'

const topics = [network, httpMessages, restFetch, storage, accessSecurity, rendering]
export const browserLessons = topics.map(({ lesson }) => lesson)
export const browserTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'web-tools', lessonId: lesson.id }, tasks),
)
