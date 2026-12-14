// @vitest-environment node
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

const migration = readFileSync(new URL('../../../supabase/migrations/20261126000100_learning_progress.sql', import.meta.url), 'utf8')
const first = 'b4df675b-7d8c-4efc-a030-d39118065311'
const second = 'b4df675b-7d8c-4efc-a030-d39118065312'
const tables = ['lesson_completions', 'current_lessons', 'lesson_bookmarks', 'quiz_attempts', 'quiz_answers']
const old = '2026-07-01T12:00:00.000Z'
const recent = '2026-07-02T12:00:00.000Z'
const lessonKey = 'javascript-basics/variables'
const attempt = {
  kind: 'attempt', id: 'attempt-1', lessonKey, at: old, score: 1, total: 2,
  answers: { syntax: [1], semantics: [0, 2] }, incorrectQuestionIds: ['semantics'],
}
const changes = [
  { kind: 'completion', id: 'completion-1', lessonKey, at: recent },
  { kind: 'current', id: 'current-1', lessonKey, at: recent },
  { kind: 'bookmark', id: 'bookmark-1', lessonKey, at: recent, saved: true },
  attempt,
]

let db: PGlite

async function authenticate(user: string, isAnonymous = false) {
  await db.exec('set role authenticated')
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: user, is_anonymous: isAnonymous })])
}

function push(owner: string, operations: object[]) {
  return db.query('select public.apply_learning_changes($1, $2::jsonb)', [owner, JSON.stringify(operations)])
}

beforeAll(async () => {
  db = await PGlite.create()
  // Provide the Auth roles and JWT helpers that Supabase normally installs.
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
  await db.exec(migration)
}, 20_000)

beforeEach(async () => {
  await db.exec('reset role; truncate auth.users cascade')
  await db.query('insert into auth.users values ($1), ($2)', [first, second])
})

afterAll(async () => { await db?.close() })

describe('Миграция в PostgreSQL и политики RLS', () => {
  it('изолирует SELECT, INSERT, UPDATE и DELETE двух пользователей по всем таблицам', async () => {
    await authenticate(first)
    await push(first, changes)
    await authenticate(second)
    await push(second, changes)

    for (const user of [first, second]) {
      const another = user === first ? second : first
      await authenticate(user)
      for (const table of tables) {
        const { rows } = await db.query<{ user_id: string }>(`select user_id from public.${table}`)
        expect(rows.length).toBeGreaterThan(0)
        expect(rows.every((row) => row.user_id === user)).toBe(true)
        expect((await db.query(`update public.${table} set user_id = $1 where user_id = $2`, [user, another])).affectedRows).toBe(0)
        expect((await db.query(`delete from public.${table} where user_id = $1`, [another])).affectedRows).toBe(0)
        await expect(db.query(`update public.${table} set user_id = $1 where user_id = $2`, [another, user])).rejects.toMatchObject({ code: '42501' })
      }
      await expect(db.query('insert into public.lesson_completions (user_id,lesson_key) values ($1,$2)', [another, 'forged'])).rejects.toMatchObject({ code: '42501' })
      await expect(push(another, changes)).rejects.toMatchObject({ code: '42501' })
    }

    expect((await db.query('delete from public.quiz_attempts where user_id = $1', [second])).affectedRows).toBe(1)
    expect((await db.query('select * from public.quiz_answers')).rows).toEqual([])
    await authenticate(first)
    expect((await db.query('select * from public.quiz_answers')).rows).toHaveLength(2)
  })

  it('отказывает анонимной роли и анонимной Auth-сессии', async () => {
    await db.exec('set role anon')
    await expect(push(first, changes)).rejects.toMatchObject({ code: '42501' })
    for (const table of tables) await expect(db.query(`select * from public.${table}`)).rejects.toMatchObject({ code: '42501' })

    await authenticate(first)
    await push(first, changes)
    await authenticate(first, true)
    for (const table of tables) expect((await db.query(`select * from public.${table}`)).rows).toEqual([])
    await expect(push(first, changes)).rejects.toMatchObject({ code: '42501' })
  })

  it('атомарно сохраняет ответы, повторяет операцию и разрешает конфликты на сервере', async () => {
    await authenticate(first)
    await push(first, changes)
    await push(first, [
      { ...attempt, score: 0 },
      { kind: 'completion', id: 'earliest', lessonKey, at: old },
      { kind: 'current', id: 'stale-current', lessonKey: 'stale', at: old },
      { kind: 'bookmark', id: 'bookmark-2', lessonKey, at: recent, saved: false },
      { kind: 'bookmark', id: 'old', lessonKey, at: old, saved: true },
    ])
    expect((await db.query('select score from public.quiz_attempts')).rows).toEqual([{ score: 1 }])
    expect((await db.query('select question_id, choice_indices, is_incorrect from public.quiz_answers order by question_id')).rows).toEqual([
      { question_id: 'semantics', choice_indices: [0, 2], is_incorrect: true },
      { question_id: 'syntax', choice_indices: [1], is_incorrect: false },
    ])
    expect((await db.query('select completed_at from public.lesson_completions')).rows).toEqual([{ completed_at: new Date(old) }])
    expect((await db.query('select lesson_key from public.current_lessons')).rows).toEqual([{ lesson_key: lessonKey }])
    expect((await db.query('select saved from public.lesson_bookmarks')).rows).toEqual([{ saved: false }])

    await expect(push(first, [{ ...attempt, id: 'invalid', answers: { syntax: [-1] } }])).rejects.toMatchObject({ code: '23514' })
    expect((await db.query('select attempt_id from public.quiz_attempts')).rows).toEqual([{ attempt_id: 'attempt-1' }])
  })
})
