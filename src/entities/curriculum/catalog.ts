import { javascriptTopics } from './javascript-basics'
import { javascriptAdvancedId, javascriptAdvancedLessons } from './javascript-advanced'
import { htmlLessons } from './html'
import { cssLessons } from './css'
import { typescriptLessons } from './typescript'
import { reactLessons } from './react'
import { reduxLessons } from './redux-toolkit'
import { browserLessons } from './browser-http'
import { gitLessons } from './git-tools'
import { testingLessons } from './testing'
import { interviewLessons } from './interview'
import { jsBasicsId } from './javascript-basics/helpers'
import type { LearningModule, LessonRef, ReadyLesson } from './model'

export const modules: readonly LearningModule[] = [
  {
    id: jsBasicsId, title: 'JavaScript — основы', symbol: 'JS', tone: 'yellow',
    plannedLessons: javascriptTopics.length, lessons: javascriptTopics,
    description: 'От типов, условий и функций до коллекций, обработки ошибок и работы с данными.', keywords: ['javascript', 'js', 'основы'],
  },
  {
    id: javascriptAdvancedId, title: 'JavaScript — углублённый уровень', symbol: '{ }', tone: 'yellow',
    plannedLessons: javascriptAdvancedLessons.length, lessons: javascriptAdvancedLessons, description: 'Окружения, ссылки, прототипы, асинхронность, DOM и жизненный цикл ресурсов.',
    keywords: ['javascript', 'closure', 'promise', 'event loop'],
  },
  {
    id: 'html', title: 'HTML', symbol: '</>', tone: 'orange', plannedLessons: htmlLessons.length,
    description: 'Семантика, формы и доступная разметка.', keywords: ['HTML', 'вёрстка', 'markup'],
    lessons: htmlLessons,
  },
  {
    id: 'css', title: 'CSS', symbol: '#', tone: 'violet', plannedLessons: cssLessons.length, lessons: cssLessons,
    description: 'Каскад, Flexbox, Grid и адаптивная вёрстка.', keywords: ['css', 'flexbox', 'grid', 'каскад'],
  },
  {
    id: 'typescript', title: 'TypeScript', symbol: 'TS', tone: 'blue', plannedLessons: typescriptLessons.length, lessons: typescriptLessons,
    description: 'От вывода типов, объектов и функций до обобщений, Utility Types и безопасной типизации ответов API.',
    keywords: ['typescript', 'generics', 'интерфейсы', 'сужение типов', 'utility types', 'api'],
  },
  {
    id: 'react', title: 'React', symbol: 'atom', tone: 'cyan', plannedLessons: reactLessons.length, lessons: reactLessons,
    description: 'Компоненты, состояние, хуки и композиция.', keywords: ['react', 'hooks', 'components'],
  },
  {
    id: 'redux-toolkit', title: 'Redux Toolkit', symbol: 'redux', tone: 'violet', plannedLessons: reduxLessons.length, lessons: reduxLessons,
    description: 'Store, срезы состояния, асинхронные действия и RTK Query.', keywords: ['redux', 'rtk', 'global state', 'хранилище'],
  },
  {
    // Keep the original module URL for existing links.
    id: 'web-tools', title: 'Браузер, HTTP и API', symbol: 'network', tone: 'cyan', plannedLessons: browserLessons.length, lessons: browserLessons,
    description: 'Сеть, запросы, хранение данных и работа браузера.', keywords: ['http', 'network', 'браузер', 'api'],
  },
  {
    id: 'git-tools', title: 'Git и инструменты разработки', symbol: 'git', tone: 'green', plannedLessons: gitLessons.length, lessons: gitLessons,
    description: 'Контроль версий, рабочий процесс, инструменты сборки и диагностики.', keywords: ['git', 'github', 'npm', 'vite', 'devtools', 'ci/cd'],
  },
  {
    id: 'testing', title: 'Тестирование', symbol: 'test', tone: 'green', plannedLessons: testingLessons.length, lessons: testingLessons,
    description: 'Модульные и интеграционные тесты интерфейсов.', keywords: ['testing', 'vitest', 'тесты'],
  },
  {
    id: 'interview', title: 'Подготовка к собеседованиям', symbol: 'interview', tone: 'blue', plannedLessons: interviewLessons.length, lessons: interviewLessons,
    description: 'Технические вопросы и подготовка к лайв-кодингу.', keywords: ['interview', 'собеседование'],
  },
]

export function findModule(moduleId: string | undefined) {
  return modules.find((module) => module.id === moduleId)
}

export function findLesson(moduleId: string | undefined, lessonId: string | undefined) {
  return findModule(moduleId)?.lessons.find((lesson) => lesson.id === lessonId)
}

export interface PublishedTopic {
  ref: LessonRef
  lesson: ReadyLesson
  module: LearningModule
}

export const publishedTopics: readonly PublishedTopic[] = modules.flatMap((module) =>
  module.lessons.flatMap((lesson) => lesson.status === 'ready'
    ? [{ ref: { moduleId: module.id, lessonId: lesson.id }, lesson, module }]
    : []),
)
