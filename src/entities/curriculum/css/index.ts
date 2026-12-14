import { attachExercises } from '../material'
import * as selectorsCascade from './selectors-cascade'
import * as boxSizing from './box-sizing'
import * as positionDisplay from './position-display'
import * as flexbox from './flexbox'
import * as gridResponsive from './grid-responsive'
import * as typeAndStates from './type-and-states'
import * as motion from './motion'
import * as organization from './organization'
import * as specificityLayers from './specificity-layers'
import * as inheritance from './inheritance'
import * as sizingUnits from './sizing-units'
import * as stackingContexts from './stacking-contexts'
import * as flexSizing from './flex-sizing'
import * as gridPlacement from './grid-placement'
import * as responsiveLayout from './responsive-layout'
import * as containerQueries from './container-queries'
import * as pseudoSelectors from './pseudo-selectors'
import * as variablesFluid from './variables-fluid'
import * as overflowDebug from './overflow-debug'
import * as motionPreferences from './motion-preferences'

const topics = [selectorsCascade, specificityLayers, inheritance, boxSizing, sizingUnits, positionDisplay,
  stackingContexts, flexbox, flexSizing, gridResponsive, gridPlacement, responsiveLayout, containerQueries,
  typeAndStates, pseudoSelectors, variablesFluid, overflowDebug, motion, motionPreferences, organization]
export const cssLessons = topics.map(({ lesson }, index) => ({ ...lesson, order: index + 1 }))
export const cssTasks = topics.flatMap(({ lesson, tasks }) =>
  attachExercises({ moduleId: 'css', lessonId: lesson.id }, tasks),
)
