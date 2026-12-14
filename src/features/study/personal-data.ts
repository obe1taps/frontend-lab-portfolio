import { useEffect, useMemo, useState } from 'react'
import { useProgress } from '@/entities/learning-progress/model'
import { personalStudy } from '@/entities/learning-progress/personal-study'
import { calendarDay } from '@/entities/learning-progress/review-calendar'
import { studyEntries, studyPreferences } from '@/entities/learning-progress/study-state'
import { usePractice } from '@/entities/practice/context'

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
const localDay = () => calendarDay(new Date(), zone)!

export function usePersonalStudy() {
  const record = useProgress(({ record }) => record)
  const save = useProgress(({ saveStudy }) => saveStudy)
  const attempts = usePractice(({ attempts }) => attempts)
  const drafts = usePractice(({ drafts }) => drafts)
  const [today, setToday] = useState(localDay)
  useEffect(() => {
    const refresh = () => setToday(localDay())
    const id = window.setInterval(refresh, 15_000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const practiceAttempts = useMemo(() => Object.values(attempts).flatMap((item) => item?.attempt ?? []), [attempts])
  const data = useMemo(() => personalStudy(record, practiceAttempts, zone, today), [record, practiceAttempts, today])
  const sessions = useMemo(() => studyEntries(record.study, 'session')
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || b.id.localeCompare(a.id)), [record.study])
  const activeSession = sessions.find(({ entry }) => !entry.finished)?.entry
  return { data, record, drafts, practiceAttempts, save, today, settings: studyPreferences(record.study), sessions, activeSession }
}

export type PersonalStudyView = ReturnType<typeof usePersonalStudy>
