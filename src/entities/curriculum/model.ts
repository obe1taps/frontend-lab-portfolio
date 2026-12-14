export type ModuleTone = 'yellow' | 'orange' | 'violet' | 'blue' | 'cyan' | 'green'
type ModuleSymbol = 'JS' | '{ }' | '</>' | '#' | 'TS' | 'atom' | 'redux' | 'network' | 'git' | 'test' | 'interview'
export type Difficulty = 'beginner' | 'basic' | 'challenge'

export const difficultyLabels: Record<Difficulty, string> = {
  beginner: 'Начальный', basic: 'Базовый', challenge: 'Повышенный',
}

export interface LessonRef {
  moduleId: string
  lessonId: string
}

export type LessonDiagram = 'box-model' | 'position' | 'flex' | 'grid'
export type LessonSnippetLanguage = 'xml' | 'css' | 'typescript' | 'tsx' | 'http' | 'bash' | 'yaml' | 'plaintext'

export type TheoryBlock =
  | { kind: 'paragraph' | 'note'; text: string }
  | { kind: 'example'; title: string; code: string; steps: readonly string[]; modules?: Readonly<Record<string, string>>; language?: LessonSnippetLanguage }
  | { kind: 'table'; caption: string; headers: readonly string[]; rows: readonly (readonly string[])[] }
  | { kind: 'diagram'; diagram: LessonDiagram; caption: string }
  | { kind: 'preview'; title: string; html: string; css: string }
  | { kind: 'type-example'; title: string; variants: readonly { label: string; code: string; explanation: string; passes: boolean }[] }

export interface TheorySection {
  id: string
  title: string
  blocks: readonly TheoryBlock[]
}

interface LessonOutline {
  id: string
  title: string
  description: string
  order: number
  keywords: readonly string[]
}

interface QuestionBody {
  id: string
  prompt: string
  options: readonly string[]
  explanation: string
}

export type QuizQuestion = QuestionBody & (
  | { kind: 'single'; correct: number }
  | { kind: 'multiple'; correct: readonly number[] }
  | { kind: 'output'; correct: number; code: string }
)

export interface InterviewQuestion {
  question: string
  answer: string
  criteria?: readonly string[]
  mistakeTitles?: readonly string[]
}

export interface ReadyLesson extends LessonOutline {
  status: 'ready'
  durationMinutes: number
  difficulty: Difficulty
  objectives: readonly string[]
  sections: readonly TheorySection[]
  mistakes: readonly { title: string; explanation: string }[]
  cheatSheet: readonly string[]
  questions: readonly QuizQuestion[]
  interview: readonly InterviewQuestion[]
  sources: readonly { label: string; url: string }[]
  prerequisites?: readonly LessonRef[]
  related?: readonly LessonRef[]
}

export interface PreviewLesson extends LessonOutline {
  status: 'preview'
  durationMinutes: number
  points: readonly string[]
  example: { filename: string; code: string }
}

export interface PlannedLesson extends LessonOutline {
  status: 'planned'
}

export type Lesson = ReadyLesson | PreviewLesson | PlannedLesson

export interface LearningModule {
  id: string
  title: string
  description: string
  symbol: ModuleSymbol
  tone: ModuleTone
  plannedLessons: number
  keywords: readonly string[]
  lessons: readonly Lesson[]
}
