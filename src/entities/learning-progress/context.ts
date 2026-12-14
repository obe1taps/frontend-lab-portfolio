import { createContext } from 'react'
import type { StoreApi } from 'zustand/vanilla'
import type { LearningState } from './model'

export const ProgressContext = createContext<StoreApi<LearningState> | null>(null)
