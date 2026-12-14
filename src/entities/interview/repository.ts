import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from '@/shared/api/supabase/database'
import { validSession } from './session'
import type { InterviewRepository, RemoteInterview } from './store'

export function interviewRepository(client: SupabaseClient<Database>, owner: string): InterviewRepository {
  let latestUpdate = 0
  function parse(row: { revision: string; payload: Json }): RemoteInterview {
    if (!validSession(row.payload, owner)) throw new Error('Облачная запись интервью повреждена или имеет другую версию.')
    return { revision: row.revision, session: row.payload }
  }
  return {
    async load(signal) {
      const rows: RemoteInterview[] = []
      const pageSize = 100
      const since = latestUpdate ? new Date(latestUpdate - 60_000).toISOString() : undefined
      let seenThrough = latestUpdate
      let after: string | undefined
      for (;;) {
        const query = client.from('interview_sessions').select('id,revision,payload,updated_at').eq('user_id', owner)
          .order('id').limit(pageSize).abortSignal(signal)
        const recent = since ? query.gte('updated_at', since) : query
        const { data, error } = await (after ? recent.gt('id', after) : recent)
        if (error) throw error
        for (const row of data ?? []) {
          if (validSession(row.payload, owner) && row.id === row.payload.id) rows.push(parse(row))
          seenThrough = Math.max(seenThrough, Date.parse(row.updated_at) || 0)
        }
        after = data?.at(-1)?.id
        if (!after || (data?.length ?? 0) < pageSize) {
          latestUpdate = seenThrough
          return rows
        }
      }
    },
    async save(operation, base, signal) {
      const { data, error } = await client.rpc('save_interview_session', {
        session_id: operation.session.id, next_revision: operation.revision,
        base_revision: base, session_payload: JSON.parse(JSON.stringify(operation.session)) as Json,
      }).abortSignal(signal)
      if (error) throw error
      if (!data?.[0]) throw new Error('Сервер не подтвердил сохранение интервью.')
      return parse(data[0])
    },
  }
}
