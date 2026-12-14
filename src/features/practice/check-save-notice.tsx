import { useStore } from 'zustand'
import type { PracticeProgress } from '@/entities/practice/progress'

export function SavedNotice({ controller, taskId, attemptId, code }: {
  controller: PracticeProgress; taskId: string; attemptId: string; code: string
}) {
  const saved = useStore(controller.state, (state) => {
    const draft = state.drafts[taskId]
    return state.attempts[attemptId]?.pending === false && draft?.saved?.code === code
      && (draft.pending ?? draft.saved).code === code && (controller.cloud || !state.cacheError)
  })
  return saved ? <p>{controller.cloud ? 'Решение сохранено в облаке.' : 'Решение сохранено в браузере.'}</p> : null
}
