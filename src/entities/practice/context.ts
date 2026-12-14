import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import type { PracticeProgress } from './progress'

export const PracticeContext = createContext<PracticeProgress | null>(null)

export function usePracticeController() {
  const controller = useContext(PracticeContext)
  if (!controller) throw new Error('Practice context is missing')
  return controller
}

export function usePractice<T>(selector: (state: ReturnType<PracticeProgress['state']['getState']>) => T) {
  return useStore(usePracticeController().state, selector)
}
