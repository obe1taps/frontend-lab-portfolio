import { attachExercises } from '../material'
import * as structure from './document'
import * as semantics from './semantics'
import * as media from './media'
import * as listsTables from './lists-tables'
import * as forms from './forms'
import * as linksLists from './links-lists'
import * as responsiveImages from './responsive-images'
import * as inputControls from './input-controls'
import * as constraintValidation from './constraint-validation'
import * as keyboardFocus from './keyboard-focus'
import * as accessibleNames from './accessible-names'
import * as metadataQuality from './metadata-quality'

const topics = [structure, semantics, linksLists, media, responsiveImages, listsTables, forms,
  inputControls, constraintValidation, keyboardFocus, accessibleNames, metadataQuality]
export const htmlLessons = topics.map(({ lesson }, index) => ({ ...lesson, order: index + 1 }))
export const htmlTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'html', lessonId: lesson.id }, tasks),
)
