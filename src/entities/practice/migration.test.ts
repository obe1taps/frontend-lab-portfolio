// @vitest-environment node
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, expect, it } from 'vitest'

const sql = readFileSync(new URL('../../../supabase/migrations/20261126000200_practice_progress.sql', import.meta.url), 'utf8')
const personal = readFileSync(new URL('../../../supabase/migrations/20261203000100_personal_study.sql', import.meta.url), 'utf8')
const first = '7be8c193-7aaf-4f5c-a79b-d39118065311'
const second = '7be8c193-7aaf-4f5c-a79b-d39118065312'
const one = '1'.repeat(32)
const two = '2'.repeat(32)
const three = '3'.repeat(32)
const prior = '4'.repeat(32)
const task = 'order-total'
let database: PGlite

beforeAll(async () => {
  database = await PGlite.create()
  await database.exec(`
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
  await database.query('insert into auth.users values ($1), ($2)', [first, second])
  await database.exec(sql)
  await database.query("insert into public.practice_attempts (user_id,attempt_id,task_id,mode,passed,total,results) values ($1,$2,$3,'manual',0,0,'[]')",
    [first, prior, task])
  await database.exec(personal)
}, 20_000)

afterAll(async () => { await database?.close() })

async function login(user: string, anonymous = false) {
  await database.exec('set role authenticated')
  await database.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: user, is_anonymous: anonymous })])
}

function save(owner: string, source: string, next: string, base: string | null) {
  return database.query<{ source: string; revision: string }>(
    'select source, revision from public.save_practice_draft($1,$2,$3,$4,$5)', [owner, task, source, next, base],
  )
}

it('проверяет CAS, повторную отправку и политики для двух пользователей', async () => {
  await login(first)
  expect((await save(first, 'initial', one, null)).rows).toEqual([{ source: 'initial', revision: one }])
  expect((await save(first, 'updated', two, one)).rows).toEqual([{ source: 'updated', revision: two }])
  expect((await save(first, 'stale', three, one)).rows).toEqual([{ source: 'updated', revision: two }])
  expect((await save(first, 'updated', two, one)).rows).toEqual([{ source: 'updated', revision: two }])
  await database.query(
    "insert into public.practice_attempts (attempt_id, task_id, mode, passed, total, results) values ($1,$2,'auto',0,1,$3::jsonb)",
    [one, task, '[{"passed":false}]'],
  )
  await login(second)
  expect((await database.query('select * from public.practice_drafts')).rows).toEqual([])
  expect((await database.query('select * from public.practice_attempts')).rows).toEqual([])
  expect((await database.query("update public.practice_drafts set source = 'foreign'")).affectedRows).toBe(0)
  expect((await database.query('delete from public.practice_attempts')).affectedRows).toBe(0)
  await expect(save(first, 'foreign', three, two)).rejects.toMatchObject({ code: '42501' })
  expect((await save(second, 'second account', three, null)).rows).toEqual([{ source: 'second account', revision: three }])
  await login(first, true)
  expect((await database.query('select * from public.practice_drafts')).rows).toEqual([])
  await expect(save(first, 'anonymous', three, two)).rejects.toMatchObject({ code: '42501' })
  await database.exec('set role anon')
  await expect(database.query('select * from public.practice_attempts')).rejects.toMatchObject({ code: '42501' })
})

it('добавляет персональные записи и снимки практики без повреждения старых попыток', async () => {
  const command = 'select public.apply_personal_study_changes($1, $2::jsonb)'
  const newer = { key: 'preferences', id: 'later', at: '2026-12-03T11:00:00Z', entry: { kind: 'preferences', settings: { minutes: 45 } } }
  const older = { ...newer, id: 'earlier', at: '2026-12-03T10:00:00Z', entry: { kind: 'preferences', settings: { minutes: 15 } } }
  const session = { key: 'session:one', id: 'finish', at: newer.at, entry: { kind: 'session', id: 'one', index: 1, finished: true } }
  await login(first)
  expect((await database.query('select repeat_day,source_snapshot,has_source_snapshot from public.practice_attempts where attempt_id = $1', [prior])).rows)
    .toEqual([{ repeat_day: null, source_snapshot: null, has_source_snapshot: false }])
  await database.query(command, [first, JSON.stringify([newer, older, newer, session, {
    ...session, id: 'stale', at: '2026-12-03T13:00:00Z', entry: { ...session.entry, index: 0, finished: false },
  }])])
  expect((await database.query('select entry from public.personal_study order by entry_key')).rows)
    .toEqual([{ entry: newer.entry }, { entry: session.entry }])
  const repeat = '5'.repeat(32)
  await database.query("insert into public.practice_attempts (user_id,attempt_id,task_id,mode,passed,total,results,repeat_day,source_snapshot) values ($1,$2,$3,'manual',0,0,'[]','2026-12-03','const result = 5')",
    [first, repeat, task])
  expect((await database.query('select has_source_snapshot from public.practice_attempts where attempt_id = $1', [repeat])).rows)
    .toEqual([{ has_source_snapshot: true }])
  await login(second)
  expect((await database.query('select * from public.personal_study')).rows).toEqual([])
  expect((await database.query('select source_snapshot from public.practice_attempts')).rows).toEqual([])
  await expect(database.query(command, [first, JSON.stringify([older])])).rejects.toMatchObject({ code: '42501' })
  expect((await database.query("update public.personal_study set entry = '{}' where user_id = $1", [first])).affectedRows).toBe(0)
  await login(first, true)
  expect((await database.query('select * from public.personal_study')).rows).toEqual([])
  await expect(database.query(command, [first, JSON.stringify([newer])])).rejects.toMatchObject({ code: '42501' })
})
