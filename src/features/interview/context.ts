import { createContext, useContext } from 'react'
import type { InterviewStore } from '@/entities/interview/store'

export const InterviewContext = createContext<InterviewStore | null>(null)

export function useInterviewStore() {
  const store = useContext(InterviewContext)
  if (!store) throw new Error('Контекст собеседования недоступен.')
  return store
}
