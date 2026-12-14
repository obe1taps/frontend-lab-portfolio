begin;

set local lock_timeout = '5s';
set local statement_timeout = '2min';

create table if not exists public.interview_sessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  id uuid not null,
  revision uuid not null,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint interview_payload_shape check (
    coalesce(jsonb_typeof(payload) = 'object'
      and payload -> 'version' = '1'::jsonb
      and payload ->> 'owner' = user_id::text
      and payload ->> 'id' = id::text
      and payload ->> 'status' in ('active', 'completed', 'expired', 'interrupted')
      and jsonb_typeof(payload -> 'config') = 'object'
      and jsonb_typeof(payload -> 'items') = 'array'
      and jsonb_typeof(payload -> 'answers') = 'object'
      and octet_length(payload::text) <= 1200000, false)
  )
);

create index if not exists interview_sessions_by_owner_update
  on public.interview_sessions (user_id, updated_at);

alter table public.interview_sessions enable row level security;
revoke all on table public.interview_sessions from public, anon, authenticated;
grant select on table public.interview_sessions to authenticated;
drop policy if exists interview_sessions_read_own on public.interview_sessions;
create policy interview_sessions_read_own on public.interview_sessions
  for select to authenticated using ((select auth.uid()) = user_id
    and coalesce((select auth.jwt()) ->> 'is_anonymous', 'false') = 'false');

create or replace function public.save_interview_session(
  session_id uuid, next_revision uuid, base_revision uuid, session_payload jsonb
)
returns table (revision uuid, payload jsonb)
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  existing public.interview_sessions%rowtype;
  incoming_status text := session_payload ->> 'status';
begin
  if owner is null or coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'false' then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if session_id is null or next_revision is null or session_payload is null
    or session_payload ->> 'owner' is distinct from owner::text
    or session_payload ->> 'id' is distinct from session_id::text
    or jsonb_typeof(session_payload -> 'items') is distinct from 'array'
    or jsonb_typeof(session_payload -> 'answers') is distinct from 'object'
    or octet_length(session_payload::text) > 1200000 then
    raise exception 'Invalid interview payload' using errcode = '22023';
  end if;
  if jsonb_array_length(session_payload -> 'items') not between 1 and 20
    or (select count(*) from jsonb_object_keys(session_payload -> 'answers')) > 20
    or exists (
      select 1 from jsonb_each(session_payload -> 'answers') answer
      where jsonb_typeof(answer.value) <> 'object'
        or length(coalesce(answer.value ->> 'text', '')) > 6000
        or length(coalesce(answer.value ->> 'source', '')) > 60000
        or length(coalesce(answer.value #>> '{submission,source}', '')) > 60000
        or (answer.value ? 'grade' and coalesce(answer.value -> 'grade' not in ('0'::jsonb, '1'::jsonb, '2'::jsonb, '3'::jsonb), true))
        or not exists (
          select 1 from jsonb_array_elements(session_payload -> 'items') item
          where item ->> 'id' = answer.key
        )
    ) then
    raise exception 'Interview limits exceeded' using errcode = '22023';
  end if;

  if base_revision is null then
    insert into public.interview_sessions (user_id, id, revision, payload)
      values (owner, session_id, next_revision, session_payload)
      on conflict (user_id, id) do nothing;
  end if;

  select s.* into existing from public.interview_sessions s
    where s.user_id = owner and s.id = session_id for update;
  if not found then
    raise exception 'Interview revision not found' using errcode = '40001';
  end if;
  if existing.revision = next_revision or existing.revision is distinct from base_revision then
    return query select existing.revision, existing.payload;
    return;
  end if;
  if existing.payload -> 'items' is distinct from session_payload -> 'items'
    or existing.payload -> 'config' is distinct from session_payload -> 'config'
    or existing.payload -> 'startedAt' is distinct from session_payload -> 'startedAt' then
    raise exception 'Interview scenario is immutable' using errcode = '22023';
  end if;
  if existing.payload ->> 'status' <> 'active' then
    if incoming_status <> existing.payload ->> 'status'
      or (existing.payload - 'answers') is distinct from (session_payload - 'answers')
      or (
        select coalesce(jsonb_object_agg(key, value - 'grade'), '{}'::jsonb)
        from jsonb_each(existing.payload -> 'answers')
      ) is distinct from (
        select coalesce(jsonb_object_agg(key, value - 'grade'), '{}'::jsonb)
        from jsonb_each(session_payload -> 'answers')
      ) then
      raise exception 'Completed answers are immutable' using errcode = '22023';
    end if;
  end if;
  update public.interview_sessions s set revision = next_revision, payload = session_payload, updated_at = now()
    where s.user_id = owner and s.id = session_id;
  return query select next_revision, session_payload;
end;
$$;

revoke all on function public.save_interview_session(uuid, uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_interview_session(uuid, uuid, uuid, jsonb) to authenticated;

commit;
