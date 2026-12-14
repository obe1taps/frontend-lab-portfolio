import { attachExercises } from '../material'
import * as gitBasics from './git-basics'
import * as branchesConflicts from './branches-conflicts'
import * as npmViteLint from './npm-vite-lint'
import * as githubCi from './github-ci'
import * as devtools from './devtools'

const topics = [gitBasics, branchesConflicts, npmViteLint, githubCi, devtools]
export const gitLessons = topics.map(({ lesson }) => lesson)
export const gitTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'git-tools', lessonId: lesson.id }, tasks),
)
