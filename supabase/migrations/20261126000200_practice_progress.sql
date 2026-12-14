begin;

create table public.practice_drafts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  task_id text not null check (length(task_id) between 1 and 160),
  source text not null check (length(source) <= 60000),
  revision text not null check (revision ~ '^[a-f0-9]{32}$'),
  updated_at timestamptz not null default now() check (isfinite(updated_at)),
  primary key (user_id, task_id)
);

create table public.practice_attempts (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  attempt_id text not null check (attempt_id ~ '^[a-f0-9]{32}$'),
  task_id text not null check (length(task_id) between 1 and 160),
  mode text not null check (mode in ('auto', 'manual')),
  passed integer not null,
  total integer not null,
  results jsonb not null,
  submitted_at timestamptz not null default now() check (isfinite(submitted_at)),
  primary key (user_id, attempt_id),
  check (jsonb_typeof(results) = 'array' and jsonb_array_length(results) = total),
  check ((mode = 'auto' and total between 1 and 24 and passed between 0 and total)
         or (mode = 'manual' and total = 0 and passed = 0))
);

create index practice_attempts_by_task on public.practice_attempts (user_id, task_id, submitted_at, attempt_id);

do $$
declare relation text;
begin
  foreach relation in array array['practice_drafts', 'practice_attempts']
  loop
    execute format('alter table public.%I enable row level security', relation);
    execute format('revoke all on table public.%I from public, anon, authenticated', relation);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', relation);
    execute format(
      'create policy own_practice on public.%I for all to authenticated
       using ((select auth.uid()) = user_id and (select coalesce(auth.jwt() ->> ''is_anonymous'', ''false'')) <> ''true'')
       with check ((select auth.uid()) = user_id and (select coalesce(auth.jwt() ->> ''is_anonymous'', ''false'')) <> ''true'')',
      relation
    );
  end loop;
end
$$;

-- Compare-and-swap. A stale request receives the existing version instead of overwriting it.
create function public.save_practice_draft(
  owner_id uuid, task_key text, source_text text, next_revision text, base_revision text
) returns setof public.practice_drafts
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if owner_id is null or owner_id is distinct from auth.uid()
     or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;

  if base_revision is null then
    insert into public.practice_drafts (user_id, task_id, source, revision)
      values (owner_id, task_key, source_text, next_revision)
      on conflict (user_id, task_id) do nothing;
  else
    update public.practice_drafts as draft
      set source = source_text, revision = next_revision, updated_at = now()
      where draft.user_id = owner_id and draft.task_id = task_key
        and draft.revision = base_revision and draft.revision <> next_revision;
  end if;

  return query select draft.* from public.practice_drafts as draft
    where draft.user_id = owner_id and draft.task_id = task_key;
end;
$$;

revoke execute on function public.save_practice_draft(uuid, text, text, text, text) from public, anon;
grant execute on function public.save_practice_draft(uuid, text, text, text, text) to authenticated;

commit;
