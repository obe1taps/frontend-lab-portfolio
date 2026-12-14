// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import { defaultConfig, selectInterview } from './selection'
import { changeInterview, newInterview } from './session'

const dir = new URL('../../../supabase/migrations/', import.meta.url)
const filename = '20261204000100_interview_sessions.sql'
const alice = 'a4df675b-7d8c-4efc-a030-d39118065311'
const bob = 'b4df675b-7d8c-4efc-a030-d39118065312'
const when = Date.parse('2026-12-04T10:00:00Z')
const items = selectInterview(defaultConfig, { seed: 'sql-fixture' }).items
const first = items[0]!
let db: PGlite

async function authenticate(user: string, anonymous = false) {
  await db.exec('reset role; set role authenticated')
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: user, is_anonymous: anonymous })])
}

function push(session: ReturnType<typeof newInterview>, revision: string, previous: string | null) {
  return db.query<{ revision: string; payload: typeof session }>('select * from public.save_interview_session($1,$2,$3,$4::jsonb)',
    [session.id, revision, previous, JSON.stringify(session)])
}

beforeAll(async () => {
  db = await PGlite.create()
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    grant usage on schema auth to anon, authenticated;
    create function auth.jwt() returns jsonb language sql stable
    as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
    create function auth.uid() returns uuid language sql stable
    as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  `)
  for (const name of readdirSync(dir).filter((name) => name.endsWith('.sql') && name <= filename).sort()) {
    await db.exec(readFileSync(new URL(name, dir), 'utf8'))
  }
}, 25_000)

beforeEach(async () => {
  await db.exec('reset role; truncate auth.users cascade')
  await db.query('insert into auth.users values ($1), ($2)', [alice, bob])
})
afterAll(async () => { await db?.close() })

it('изолирует аккаунты, анонимный доступ и прямые записи', async () => {
  const session = newInterview(alice, defaultConfig, items, when)
  await authenticate(alice)
  await push(session, crypto.randomUUID(), null)
  await expect(db.query('update public.interview_sessions set updated_at = now()')).rejects.toMatchObject({ code: '42501' })
  expect((await db.query('select id from public.interview_sessions')).rows).toHaveLength(1)
  await authenticate(bob)
  expect((await db.query('select id from public.interview_sessions')).rows).toHaveLength(0)
  await expect(push(session, crypto.randomUUID(), null)).rejects.toMatchObject({ code: '22023' })
  await authenticate(alice, true)
  expect((await db.query('select id from public.interview_sessions')).rows).toHaveLength(0)
  await expect(push(session, crypto.randomUUID(), null)).rejects.toMatchObject({ code: '42501' })
  await db.exec('reset role; set role anon')
  await expect(db.query('select id from public.interview_sessions')).rejects.toMatchObject({ code: '42501' })
  await expect(push(session, crypto.randomUUID(), null)).rejects.toMatchObject({ code: '42501' })
})

it('повторяет тот же запрос идемпотентно и защищает готовый отчёт от устаревшей версии', async () => {
  await authenticate(alice)
  const initial = newInterview(alice, defaultConfig, items, when)
  const revision = crypto.randomUUID()
  const finalRevision = crypto.randomUUID()
  await push(initial, revision, null)
  expect((await push(initial, revision, null)).rows[0]?.revision).toBe(revision)
  const answered = changeInterview(changeInterview(initial, { kind: 'text', value: 'Сохранённый ответ' }, when),
    { kind: 'state', state: 'answered' }, when)
  const finished = changeInterview(answered, { kind: 'finish' }, when)
  await push(finished, finalRevision, revision)
  const stale = await push(initial, crypto.randomUUID(), revision)
  expect(stale.rows[0]?.payload.status).toBe('completed')
  await expect(push(initial, crypto.randomUUID(), finalRevision)).rejects.toMatchObject({ code: '22023' })
  await expect(push({ ...finished, answers: {} }, crypto.randomUUID(), finalRevision)).rejects.toMatchObject({ code: '22023' })
  const rated = changeInterview(finished, { kind: 'grade', id: first.id, grade: 1 }, when)
  expect((await push(rated, crypto.randomUUID(), finalRevision)).rows[0]?.payload.answers[first.id]?.grade).toBe(1)
})

it('ограничивает размер и оставляет прежние таблицы прогресса доступными', async () => {
  await authenticate(alice)
  const session = newInterview(alice, defaultConfig, items, when)
  await expect(push({ ...session, answers: { [first.id]: { text: 'a'.repeat(6001) } } }, crypto.randomUUID(), null)).rejects.toMatchObject({ code: '22023' })
  for (const table of ['quiz_attempts', 'personal_study', 'practice_drafts', 'practice_attempts']) {
    expect((await db.query(`select * from public.${table}`)).rows).toEqual([])
  }
})

it('добавление схемы интервью сохраняет старые записи и подписанный черновик', async () => {
  const revision = 'a4df675b7d8c4efca030d39118065311'
  await db.query("insert into public.lesson_completions(user_id,lesson_key,completed_at) values ($1,'javascript-basics/variables',now())", [alice])
  await db.query("insert into public.practice_drafts(user_id,task_id,source,revision) values ($1,'order-total','const result = 0',$2)", [alice, revision])
  await db.exec(readFileSync(new URL(filename, dir), 'utf8'))
  await authenticate(alice)
  expect((await db.query('select lesson_key from public.lesson_completions')).rows).toEqual([{ lesson_key: 'javascript-basics/variables' }])
  expect((await db.query('select source,revision from public.practice_drafts')).rows).toEqual([{ source: 'const result = 0', revision }])
})
