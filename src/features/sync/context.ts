import { createContext, useContext } from 'react'
import type { ProgressSync } from '@/entities/learning-progress/sync'

export const SyncContext = createContext<ProgressSync | null>(null)

export const useSyncController = () => useContext(SyncContext)
