import { createContext, useContext } from 'react'
import type { Account } from './model'

export const WorkspaceAccount = createContext<Account | null>(null)
export const useWorkspaceAccount = () => useContext(WorkspaceAccount)
