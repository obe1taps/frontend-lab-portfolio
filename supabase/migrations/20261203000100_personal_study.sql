begin;

set local lock_timeout = '5s';
set local statement_timeout = '2min';

create table public.personal_study (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry_key text not null check (entry_key ~ '^(preferences|(plan|plan-action|session|answer):[a-z0-9:/-]+)$' and length(entry_key) <= 240),
  change_id text collate "C" not null check (length(change_id) between 1 and 200),
  changed_at timestamptz not null,
  entry jsonb not null check (jsonb_typeof(entry) = 'object' and octet_length(entry::text) <= 32000),
  primary key (user_id, entry_key)
);

alter table public.personal_study enable row level security;
revoke all on public.personal_study from public, anon, authenticated;
grant select, insert, update on public.personal_study to authenticated;

create policy "owner manages personal study" on public.personal_study
  for all to authenticated
  using (auth.uid() = user_id and coalesce(auth.jwt()->>'is_anonymous', 'false') = 'false')
  with check (auth.uid() = user_id and coalesce(auth.jwt()->>'is_anonymous', 'false') = 'false');

create function public.apply_personal_study_changes(owner_id uuid, changes jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  operation jsonb;
begin
  if auth.uid() is distinct from owner_id or owner_id is null
    or coalesce(auth.jwt()->>'is_anonymous', 'false') <> 'false' then
    raise exception 'not permitted' using errcode = '42501';
  end if;
  if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) > 40 then
    raise exception 'invalid personal study batch' using errcode = '22023';
  end if;
  for operation in select value from jsonb_array_elements(changes) loop
    if operation->'entry'->>'kind' = 'session' and
      (coalesce(operation->'entry'->>'index', '') !~ '^[0-9]{1,2}$') then
      raise exception 'invalid personal study cursor' using errcode = '22023';
    end if;
    insert into public.personal_study as study (user_id, entry_key, change_id, changed_at, entry)
    values (owner_id, operation->>'key', operation->>'id', (operation->>'at')::timestamptz, operation->'entry')
    on conflict (user_id, entry_key) do update
      set change_id = excluded.change_id, changed_at = excluded.changed_at, entry = excluded.entry
      where (
        coalesce(excluded.entry->>'finished' = 'true' and excluded.entry->>'kind' in ('plan', 'session'), false),
        case when excluded.entry->>'kind' = 'session' then (excluded.entry->>'index')::integer else 0 end,
        excluded.changed_at, excluded.change_id
      ) > (
        coalesce(study.entry->>'finished' = 'true' and study.entry->>'kind' in ('plan', 'session'), false),
        case when study.entry->>'kind' = 'session' and coalesce(study.entry->>'index', '') ~ '^[0-9]{1,2}$'
          then (study.entry->>'index')::integer else 0 end, study.changed_at, study.change_id
      );
  end loop;
end;
$$;

revoke all on function public.apply_personal_study_changes(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.apply_personal_study_changes(uuid, jsonb) to authenticated;

alter table public.practice_attempts
  add column repeat_day date,
  add column source_snapshot text check (source_snapshot is null or char_length(source_snapshot) <= 60000),
  add column has_source_snapshot boolean generated always as (source_snapshot is not null) stored;

commit;
