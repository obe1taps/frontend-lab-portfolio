import { attachExercises } from '../material'
import * as javascript from './javascript'
import * as htmlCss from './html-css'
import * as typescriptReact from './typescript-react'
import * as stack from './stack'
import * as liveCoding from './live-coding'
import * as debugging from './debugging'
import * as projectsBehavior from './projects-behavior'

const topics = [javascript, htmlCss, typescriptReact, stack, liveCoding, debugging, projectsBehavior]
export const interviewLessons = topics.map(({ lesson }) => lesson)
export const interviewTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'interview', lessonId: lesson.id }, tasks),
)
