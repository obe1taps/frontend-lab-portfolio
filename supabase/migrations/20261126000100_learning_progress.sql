begin;

create table public.lesson_completions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_key text not null,
  completed_at timestamptz not null default now() check (isfinite(completed_at)),
  primary key (user_id, lesson_key)
);

create table public.current_lessons (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  lesson_key text not null,
  updated_at timestamptz not null default now() check (isfinite(updated_at)),
  change_id text collate "C" not null
);

create table public.lesson_bookmarks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_key text not null,
  saved boolean not null,
  updated_at timestamptz not null default now() check (isfinite(updated_at)),
  change_id text collate "C" not null,
  primary key (user_id, lesson_key)
);

create table public.quiz_attempts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  attempt_id text not null,
  lesson_key text not null,
  submitted_at timestamptz not null default now() check (isfinite(submitted_at)),
  score integer not null,
  total integer not null check (total > 0),
  check (score between 0 and total),
  primary key (user_id, attempt_id)
);

create index quiz_attempts_by_lesson
  on public.quiz_attempts (user_id, lesson_key, submitted_at, attempt_id);

create table public.quiz_answers (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  attempt_id text not null,
  question_id text not null,
  choice_indices integer[] not null check (cardinality(choice_indices) > 0 and 0 <= all (choice_indices)),
  is_incorrect boolean not null,
  primary key (user_id, attempt_id, question_id),
  foreign key (user_id, attempt_id) references public.quiz_attempts (user_id, attempt_id) on delete cascade
);

do $$
declare
  relation text;
begin
  foreach relation in array array['lesson_completions', 'current_lessons', 'lesson_bookmarks', 'quiz_attempts', 'quiz_answers']
  loop
    execute format('alter table public.%I enable row level security', relation);
    execute format('revoke all on table public.%I from public, anon, authenticated', relation);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', relation);
    execute format(
      'create policy own_progress on public.%I for all to authenticated
       using ((select auth.uid()) = user_id and (select coalesce(auth.jwt() ->> ''is_anonymous'', ''false'')) <> ''true'')
       with check ((select auth.uid()) = user_id and (select coalesce(auth.jwt() ->> ''is_anonymous'', ''false'')) <> ''true'')',
      relation
    );
  end loop;
end
$$;

-- Apply deltas in one transaction. Replaying an acknowledged batch is safe.
create function public.apply_learning_changes(owner_id uuid, changes jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  change jsonb;
  key text;
  change_time timestamptz;
begin
  if owner_id is null or owner_id is distinct from auth.uid()
    or coalesce(auth.jwt() ->> 'is_anonymous', 'false') = 'true' then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;

  if changes is null or jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) > 50 then
    raise exception 'Invalid learning changes' using errcode = '22023';
  end if;

  for change in select value from jsonb_array_elements(changes)
  loop
    key := change ->> 'lessonKey';
    change_time := (change ->> 'at')::timestamptz;

    case change ->> 'kind'
      when 'completion' then
        insert into public.lesson_completions as completion (user_id, lesson_key, completed_at)
          values (owner_id, key, change_time)
        on conflict (user_id, lesson_key) do update set completed_at = excluded.completed_at
          where excluded.completed_at < completion.completed_at;

      when 'current' then
        insert into public.current_lessons as current_lesson (user_id, lesson_key, updated_at, change_id)
          values (owner_id, key, change_time, change ->> 'id')
        on conflict (user_id) do update
          set lesson_key = excluded.lesson_key, updated_at = excluded.updated_at, change_id = excluded.change_id
          where (excluded.updated_at, excluded.change_id) > (current_lesson.updated_at, current_lesson.change_id);

      when 'bookmark' then
        insert into public.lesson_bookmarks as bookmark (user_id, lesson_key, saved, updated_at, change_id)
          values (owner_id, key, (change ->> 'saved')::boolean, change_time, change ->> 'id')
        on conflict (user_id, lesson_key) do update
          set saved = excluded.saved, updated_at = excluded.updated_at, change_id = excluded.change_id
          where (excluded.updated_at, excluded.change_id) > (bookmark.updated_at, bookmark.change_id);

      when 'attempt' then
        insert into public.quiz_attempts (user_id, attempt_id, lesson_key, submitted_at, score, total)
          values (owner_id, change ->> 'id', key, change_time, (change ->> 'score')::integer, (change ->> 'total')::integer)
          on conflict (user_id, attempt_id) do nothing;

        if found then
          insert into public.quiz_answers (user_id, attempt_id, question_id, choice_indices, is_incorrect)
          select owner_id, change ->> 'id', answer.key,
            array(select value::integer from jsonb_array_elements_text(answer.value) with ordinality order by ordinality),
            (change -> 'incorrectQuestionIds') ? answer.key
          from jsonb_each(change -> 'answers') as answer;
        end if;

      else raise exception 'Unknown learning change' using errcode = '22023';
    end case;
  end loop;
end;
$$;

revoke execute on function public.apply_learning_changes(uuid, jsonb) from public, anon;
grant execute on function public.apply_learning_changes(uuid, jsonb) to authenticated;

commit;
