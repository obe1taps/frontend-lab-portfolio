export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type OwnedRow = { user_id: string }
type Table<Row extends OwnedRow, Defaults extends keyof Row = never, Relationships extends object[] = []> = {
  Row: Row
  Insert: Omit<Row, 'user_id' | Defaults> & Partial<Pick<Row, 'user_id' | Defaults>>
  Update: Partial<Row>
  Relationships: Relationships
}

type LessonRow = OwnedRow & { lesson_key: string }
type ChangedLesson = LessonRow & { updated_at: string; change_id: string }
type PracticeDraftRow = OwnedRow & { task_id: string; source: string; revision: string; updated_at: string }

export type Database = {
  public: {
    Tables: {
      lesson_completions: Table<LessonRow & { completed_at: string }, 'completed_at'>
      current_lessons: Table<ChangedLesson, 'updated_at'>
      lesson_bookmarks: Table<ChangedLesson & { saved: boolean }, 'updated_at'>
      quiz_attempts: Table<LessonRow & { attempt_id: string; submitted_at: string; score: number; total: number }, 'submitted_at'>
      quiz_answers: Table<OwnedRow & {
        attempt_id: string
        question_id: string
        choice_indices: number[]
        is_incorrect: boolean
      }, never, [{
        foreignKeyName: 'quiz_answers_user_id_attempt_id_fkey'
        columns: ['user_id', 'attempt_id']
        isOneToOne: false
        referencedRelation: 'quiz_attempts'
        referencedColumns: ['user_id', 'attempt_id']
      }]>
      practice_drafts: Table<PracticeDraftRow, 'updated_at'>
      personal_study: Table<OwnedRow & { entry_key: string; change_id: string; changed_at: string; entry: Json }>
      interview_sessions: Table<OwnedRow & { id: string; revision: string; payload: Json; updated_at: string }, 'updated_at'>
      practice_attempts: Table<OwnedRow & {
        attempt_id: string
        task_id: string
        mode: 'auto' | 'manual'
        passed: number
        total: number
        results: Json
        submitted_at: string
        repeat_day: string | null
        source_snapshot: string | null
        has_source_snapshot: boolean
      }, 'submitted_at' | 'repeat_day' | 'source_snapshot' | 'has_source_snapshot'>
    }
    Views: Record<never, never>
    Functions: {
      apply_learning_changes: { Args: { owner_id: string; changes: Json }; Returns: undefined }
      apply_personal_study_changes: { Args: { owner_id: string; changes: Json }; Returns: undefined }
      save_practice_draft: {
        Args: { owner_id: string; task_key: string; source_text: string; next_revision: string; base_revision: string | null }
        Returns: PracticeDraftRow[]
      }
      save_interview_session: {
        Args: { session_id: string; next_revision: string; base_revision: string | null; session_payload: Json }
        Returns: Array<{ revision: string; payload: Json }>
      }
    }
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}
