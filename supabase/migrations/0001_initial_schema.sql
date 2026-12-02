-- =====================================================================
-- Mentora — database setup, version 1
-- Run once in Supabase: SQL Editor → New query → paste all → Run.
--
-- What this creates:
--   People and roles, trainer invitations, trainings → modules → lessons,
--   groups (cohorts), live sessions, attendance, lesson progress,
--   assignments and submissions, gamified quizzes (7 question types,
--   locked answer keys, points, badges, leaderboard), certificates,
--   and three private file stores.
--
-- Privacy rules (Row Level Security) are switched on for every table:
--   * Admin sees everything.
--   * A trainer sees only their own trainings, groups and participants.
--   * A participant sees only their own work.
--   * Right answers to quizzes are never sent to participants.
--   * Points and badges are only given by the database itself.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Lists of allowed values
-- ---------------------------------------------------------------------

create type public.user_role as enum ('admin', 'trainer', 'participant', 'student');

create type public.question_type as enum (
  'multiple_choice',  -- pick one (or several) choices
  'true_false',
  'match_pairs',      -- match left items to right items
  'put_in_order',     -- drag items into the right order
  'fill_gap',         -- type the missing word(s); checked against accepted answers
  'written',          -- free written answer; marked by the trainer
  'voice'             -- recorded spoken answer; marked by the trainer
);

create type public.attendance_status as enum ('present', 'late', 'absent');

create type public.submission_status as enum ('submitted', 'pass', 'redo');

create type public.attempt_status as enum ('in_progress', 'finished');

create type public.xp_reason as enum (
  'quiz',               -- points from an auto-marked quiz (only improvement on best score)
  'quiz_review',        -- points a trainer gave to a written or voice answer
  'lesson_completed',
  'assignment_passed',
  'live_attendance'
);


-- ---------------------------------------------------------------------
-- 2. Small helpers
-- ---------------------------------------------------------------------

-- A short random code without look-alike characters (no 0/O, 1/I/L).
create or replace function public.random_code(len int)
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(
    substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', (floor(random() * 31) + 1)::int, 1), ''
  )
  from generate_series(1, len);
$$;

-- Turns text into a uuid, or null if it isn't one (used for file paths).
create or replace function public.try_uuid(value text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return value::uuid;
exception when others then
  return null;
end;
$$;

-- Shuffles a JSON list, so the order stored never gives away the answer.
create or replace function public.shuffle_jsonb(arr jsonb)
returns jsonb
language sql
volatile
set search_path = ''
as $$
  select coalesce(jsonb_agg(e order by random()), '[]'::jsonb)
  from jsonb_array_elements(coalesce(arr, '[]'::jsonb)) as e;
$$;

-- Keeps updated_at current on any table that has it.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 3. People and invitations
-- ---------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default '',
  role        public.user_role not null default 'participant',
  language    text not null default 'en' check (language in ('en', 'fr', 'ar')),
  created_at  timestamptz not null default now()
);
create index on public.profiles (lower(email));

create table public.trainer_invitations (
  id           uuid primary key default gen_random_uuid(),
  email        text not null,
  invited_by   uuid references public.profiles (id) on delete set null default auth.uid(),
  accepted_at  timestamptz,
  created_at   timestamptz not null default now()
);
create unique index trainer_invitations_email_key on public.trainer_invitations (lower(email));


-- ---------------------------------------------------------------------
-- 4. Trainings, modules, lessons
-- ---------------------------------------------------------------------

create table public.trainings (
  id                      uuid primary key default gen_random_uuid(),
  trainer_id              uuid not null references public.profiles (id) on delete restrict default auth.uid(),
  kind                    text not null default 'training' check (kind in ('training', 'course')),  -- 'course' = student courses, version 2
  title                   text not null,
  description             text not null default '',
  hours                   numeric(5,1),
  -- Certificate rule
  cert_min_attendance     int not null default 80 check (cert_min_attendance between 0 and 100),
  cert_require_all_tasks  boolean not null default true,
  cert_min_quiz_percent   int check (cert_min_quiz_percent between 0 and 100),
  published               boolean not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create index on public.trainings (trainer_id);
create trigger trainings_touch before update on public.trainings
  for each row execute function public.touch_updated_at();

create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  training_id  uuid not null references public.trainings (id) on delete cascade,
  title        text not null,
  position     int not null default 0,
  created_at   timestamptz not null default now()
);
create index on public.modules (training_id, position);

create table public.lessons (
  id           uuid primary key default gen_random_uuid(),
  module_id    uuid not null references public.modules (id) on delete cascade,
  title        text not null,
  body         text not null default '',
  video_url    text,
  -- List of uploaded files: [{"name": "Slides.pdf", "path": "<training id>/..."}]
  files        jsonb not null default '[]'::jsonb,
  position     int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.lessons (module_id, position);
create trigger lessons_touch before update on public.lessons
  for each row execute function public.touch_updated_at();


-- ---------------------------------------------------------------------
-- 5. Groups (cohorts), live sessions, attendance, progress
-- ---------------------------------------------------------------------

create table public.cohorts (
  id                uuid primary key default gen_random_uuid(),
  training_id       uuid not null references public.trainings (id) on delete cascade,
  name              text not null,
  starts_on         date,
  ends_on           date,
  join_code         text not null unique default public.random_code(6),
  show_leaderboard  boolean not null default true,
  created_at        timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create index on public.cohorts (training_id);

create table public.cohort_members (
  cohort_id   uuid not null references public.cohorts (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  hide_name   boolean not null default false,   -- shown as "Participant N" on the leaderboard
  joined_at   timestamptz not null default now(),
  primary key (cohort_id, user_id)
);
create index on public.cohort_members (user_id);

create table public.live_sessions (
  id                uuid primary key default gen_random_uuid(),
  cohort_id         uuid not null references public.cohorts (id) on delete cascade,
  lesson_id         uuid references public.lessons (id) on delete set null,
  title             text not null,
  starts_at         timestamptz not null,
  duration_minutes  int not null default 60 check (duration_minutes > 0),
  meeting_url       text,
  created_at        timestamptz not null default now()
);
create index on public.live_sessions (cohort_id, starts_at);

create table public.attendance (
  live_session_id  uuid not null references public.live_sessions (id) on delete cascade,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  status           public.attendance_status not null,
  marked_at        timestamptz not null default now(),
  primary key (live_session_id, user_id)
);
create index on public.attendance (user_id);

create table public.lesson_progress (
  user_id       uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  cohort_id     uuid not null references public.cohorts (id) on delete cascade,
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  completed_at  timestamptz not null default now(),
  primary key (user_id, cohort_id, lesson_id)
);


-- ---------------------------------------------------------------------
-- 6. Assignments and submissions
-- ---------------------------------------------------------------------

create table public.assignments (
  id                     uuid primary key default gen_random_uuid(),
  lesson_id              uuid not null references public.lessons (id) on delete cascade,
  title                  text not null,
  instructions           text not null default '',
  answer_type            text not null default 'either' check (answer_type in ('text', 'file', 'either')),
  due_days_after_start   int check (due_days_after_start >= 0),
  position               int not null default 0,
  created_at             timestamptz not null default now()
);
create index on public.assignments (lesson_id);

create table public.submissions (
  id             uuid primary key default gen_random_uuid(),
  assignment_id  uuid not null references public.assignments (id) on delete cascade,
  cohort_id      uuid not null references public.cohorts (id) on delete cascade,
  user_id        uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  text_answer    text,
  file_path      text,
  status         public.submission_status not null default 'submitted',
  feedback       text,
  reviewed_by    uuid references public.profiles (id) on delete set null,
  reviewed_at    timestamptz,
  submitted_at   timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (assignment_id, cohort_id, user_id)
);
create index on public.submissions (cohort_id, status);


-- ---------------------------------------------------------------------
-- 7. Quizzes
-- ---------------------------------------------------------------------

create table public.quizzes (
  id                    uuid primary key default gen_random_uuid(),
  module_id             uuid not null references public.modules (id) on delete cascade,
  title                 text not null,
  description           text not null default '',
  timer_enabled         boolean not null default false,
  seconds_per_question  int not null default 30 check (seconds_per_question between 5 and 600),
  speed_bonus           boolean not null default true,
  max_attempts          int check (max_attempts > 0),  -- empty = unlimited retries
  show_leaderboard      boolean not null default true,
  position              int not null default 0,
  created_at            timestamptz not null default now()
);
create index on public.quizzes (module_id);

-- What participants see. Shapes of "data" by type:
--   multiple_choice: {"choices":[{"id":"a","text":"..."}], "multiple": false}
--   true_false:      {}
--   match_pairs:     {"left":[{"id":"l1","text":"..."}], "right":[{"id":"r1","text":"..."}]}
--   put_in_order:    {"items":[{"id":"s1","text":"..."}]}
--   fill_gap:        {}   (the prompt marks gaps with ___ )
--   written:         {"min_words": 50}           (optional)
--   voice:           {"max_seconds": 90}         (optional)
create table public.questions (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     uuid not null references public.quizzes (id) on delete cascade,
  type        public.question_type not null,
  prompt      text not null,
  data        jsonb not null default '{}'::jsonb,
  points      int not null default 10 check (points between 0 and 1000),
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index on public.questions (quiz_id, position);

-- Shuffle stored choices/pairs/items so the saved order never reveals the answer.
create or replace function public.questions_shuffle()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.type = 'multiple_choice' and new.data ? 'choices' then
    new.data := jsonb_set(new.data, '{choices}', public.shuffle_jsonb(new.data -> 'choices'));
  elsif new.type = 'match_pairs' and new.data ? 'right' then
    new.data := jsonb_set(new.data, '{right}', public.shuffle_jsonb(new.data -> 'right'));
  elsif new.type = 'put_in_order' and new.data ? 'items' then
    new.data := jsonb_set(new.data, '{items}', public.shuffle_jsonb(new.data -> 'items'));
  end if;
  return new;
end;
$$;
create trigger questions_shuffle before insert or update of data, type on public.questions
  for each row execute function public.questions_shuffle();

-- The locked answer key: trainers only. Shapes of "key" by type:
--   multiple_choice: {"correct":["a"]}
--   true_false:      {"correct": true}
--   match_pairs:     {"pairs":{"l1":"r1","l2":"r2"}}
--   put_in_order:    {"order":["s1","s2","s3"]}
--   fill_gap:        {"accepted":[["went"],["to the"]], "case_sensitive": false}  (one list per gap)
--   written / voice: {}  or {"model_answer":"..."} as a guide for the trainer
create table public.answer_keys (
  question_id  uuid primary key references public.questions (id) on delete cascade,
  key          jsonb not null default '{}'::jsonb,
  explanation  text not null default ''   -- shown to the participant after they answer
);

create table public.quiz_attempts (
  id               uuid primary key default gen_random_uuid(),
  quiz_id          uuid not null references public.quizzes (id) on delete cascade,
  cohort_id        uuid not null references public.cohorts (id) on delete cascade,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  attempt_number   int not null,
  status           public.attempt_status not null default 'in_progress',
  started_at       timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  finished_at      timestamptz,
  score            int not null default 0,  -- points from auto-marked questions
  max_score        int not null default 0,  -- points available from auto-marked questions
  bonus            int not null default 0,  -- speed and streak bonuses (count for the leaderboard)
  current_streak   int not null default 0,
  best_streak      int not null default 0,
  xp_awarded       int not null default 0,
  unique (quiz_id, cohort_id, user_id, attempt_number)
);
create index on public.quiz_attempts (user_id, quiz_id);

create table public.attempt_answers (
  id               uuid primary key default gen_random_uuid(),
  attempt_id       uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id      uuid not null references public.questions (id) on delete cascade,
  response         jsonb,
  audio_path       text,
  time_taken_ms    int,
  timed_out        boolean not null default false,
  is_correct       boolean,         -- empty while waiting for the trainer
  points_awarded   int not null default 0,
  bonus_points     int not null default 0,
  needs_review     boolean not null default false,
  trainer_comment  text,
  reviewed_by      uuid references public.profiles (id) on delete set null,
  reviewed_at      timestamptz,
  answered_at      timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create index on public.attempt_answers (needs_review) where needs_review;


-- ---------------------------------------------------------------------
-- 8. Points, badges, certificates
-- ---------------------------------------------------------------------

create table public.xp_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  cohort_id   uuid not null references public.cohorts (id) on delete cascade,
  amount      int not null,
  reason      public.xp_reason not null,
  source_id   uuid not null,   -- the lesson, attempt, answer, submission or live session it came from
  created_at  timestamptz not null default now(),
  unique (user_id, cohort_id, reason, source_id)
);
create index on public.xp_events (cohort_id, user_id);

-- Built-in badges have a "code" (their name is translated in the app).
-- Trainer-made badges belong to one training and have their own name.
create table public.badges (
  id           uuid primary key default gen_random_uuid(),
  code         text unique,
  training_id  uuid references public.trainings (id) on delete cascade,
  name         text not null,
  description  text not null default '',
  icon         text not null default '🏅',
  created_by   uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at   timestamptz not null default now(),
  check ((code is null) <> (training_id is null))   -- built-in XOR trainer-made
);

create table public.badge_awards (
  id          uuid primary key default gen_random_uuid(),
  badge_id    uuid not null references public.badges (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  cohort_id   uuid not null references public.cohorts (id) on delete cascade,
  awarded_by  uuid references public.profiles (id) on delete set null,
  awarded_at  timestamptz not null default now(),
  unique (badge_id, user_id, cohort_id)
);
create index on public.badge_awards (cohort_id, user_id);

create table public.certificates (
  id                uuid primary key default gen_random_uuid(),
  cohort_id         uuid not null references public.cohorts (id) on delete cascade,
  user_id           uuid not null references public.profiles (id) on delete cascade,
  participant_name  text not null,
  training_title    text not null,
  hours             numeric(5,1),
  verify_code       text not null unique default public.random_code(10),
  issued_at         timestamptz not null default now(),
  unique (cohort_id, user_id)
);

insert into public.badges (code, name, description, icon) values
  ('first_quiz',       'First quiz',        'Finished a first quiz',                         '🎯'),
  ('perfect_score',    'Perfect score',     'Got every auto-marked question right',          '💯'),
  ('streak_5',         'On fire',           '5 right answers in a row',                      '🔥'),
  ('first_task',       'First task passed', 'A first assignment marked pass',                '✅'),
  ('attended_5',       'Regular',           'Attended 5 live sessions',                      '📅'),
  ('xp_100',           'Rising star',       'Earned 100 points in a group',                  '⭐'),
  ('xp_500',           'Champion',          'Earned 500 points in a group',                  '🏆');


-- ---------------------------------------------------------------------
-- 9. "Who is this person to that thing?" checks, used by the privacy rules
--    (security definer = they can look things up without being blocked by
--    the same rules they help enforce)
-- ---------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_trainer()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('trainer', 'admin'));
$$;

create or replace function public.can_edit_training(t_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin()
      or exists (select 1 from public.trainings where id = t_id and trainer_id = auth.uid());
$$;

create or replace function public.is_training_member(t_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cohort_members m
    join public.cohorts c on c.id = m.cohort_id
    where c.training_id = t_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.can_view_training(t_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.can_edit_training(t_id) or public.is_training_member(t_id);
$$;

create or replace function public.module_training(m_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select training_id from public.modules where id = m_id;
$$;

create or replace function public.lesson_training(l_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select m.training_id from public.lessons l join public.modules m on m.id = l.module_id where l.id = l_id;
$$;

create or replace function public.quiz_training(q_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select m.training_id from public.quizzes q join public.modules m on m.id = q.module_id where q.id = q_id;
$$;

create or replace function public.question_training(qu_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select public.quiz_training(quiz_id) from public.questions where id = qu_id;
$$;

create or replace function public.cohort_training(c_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select training_id from public.cohorts where id = c_id;
$$;

create or replace function public.is_cohort_trainer(c_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.can_edit_training(public.cohort_training(c_id));
$$;

create or replace function public.is_cohort_member(c_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.cohort_members where cohort_id = c_id and user_id = auth.uid());
$$;

create or replace function public.live_session_cohort(s_id uuid)
returns uuid language sql stable security definer set search_path = ''
as $$
  select cohort_id from public.live_sessions where id = s_id;
$$;

create or replace function public.attempt_owner_cohort(a_id uuid, out owner uuid, out cohort uuid)
language sql stable security definer set search_path = ''
as $$
  select user_id, cohort_id from public.quiz_attempts where id = a_id;
$$;

-- True if the current user trains (or administers) a group this person is in.
create or replace function public.teaches_user(u_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.cohort_members m
    join public.cohorts c on c.id = m.cohort_id
    join public.trainings t on t.id = c.training_id
    where m.user_id = u_id and t.trainer_id = auth.uid()
  );
$$;


-- ---------------------------------------------------------------------
-- 10. Privacy rules (Row Level Security)
-- ---------------------------------------------------------------------

alter table public.profiles             enable row level security;
alter table public.trainer_invitations  enable row level security;
alter table public.trainings            enable row level security;
alter table public.modules              enable row level security;
alter table public.lessons              enable row level security;
alter table public.cohorts              enable row level security;
alter table public.cohort_members       enable row level security;
alter table public.live_sessions        enable row level security;
alter table public.attendance           enable row level security;
alter table public.lesson_progress      enable row level security;
alter table public.assignments          enable row level security;
alter table public.submissions          enable row level security;
alter table public.quizzes              enable row level security;
alter table public.questions            enable row level security;
alter table public.answer_keys          enable row level security;
alter table public.quiz_attempts        enable row level security;
alter table public.attempt_answers      enable row level security;
alter table public.xp_events            enable row level security;
alter table public.badges               enable row level security;
alter table public.badge_awards         enable row level security;
alter table public.certificates         enable row level security;

-- Visitors who are not logged in get nothing from any table.
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- People: see yourself; trainers see their participants; admin sees all.
create policy "profiles: read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.teaches_user(id));
create policy "profiles: edit own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- Only name and language can be changed by the person. Role changes go through set_user_role().
revoke insert, update, delete on public.profiles from authenticated;
grant update (full_name, language) on public.profiles to authenticated;

-- Invitations: admin only.
create policy "invitations: admin" on public.trainer_invitations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Trainings
-- (These check trainer_id on the row itself, so a trainer can see a training
--  the moment they create it.)
create policy "trainings: read" on public.trainings for select to authenticated
  using (trainer_id = auth.uid() or public.is_admin() or public.is_training_member(id));
create policy "trainings: create" on public.trainings for insert to authenticated
  with check (public.is_trainer() and (trainer_id = auth.uid() or public.is_admin()));
create policy "trainings: edit" on public.trainings for update to authenticated
  using (trainer_id = auth.uid() or public.is_admin())
  with check (trainer_id = auth.uid() or public.is_admin());
create policy "trainings: delete" on public.trainings for delete to authenticated
  using (trainer_id = auth.uid() or public.is_admin());

-- Modules
create policy "modules: read" on public.modules for select to authenticated
  using (public.can_view_training(training_id));
create policy "modules: write" on public.modules for all to authenticated
  using (public.can_edit_training(training_id)) with check (public.can_edit_training(training_id));

-- Lessons
create policy "lessons: read" on public.lessons for select to authenticated
  using (public.can_view_training(public.module_training(module_id)));
create policy "lessons: write" on public.lessons for all to authenticated
  using (public.can_edit_training(public.module_training(module_id)))
  with check (public.can_edit_training(public.module_training(module_id)));

-- Groups: the trainer manages; members can read their own group.
create policy "cohorts: read" on public.cohorts for select to authenticated
  using (public.can_edit_training(training_id) or public.is_cohort_member(id));
create policy "cohorts: write" on public.cohorts for all to authenticated
  using (public.can_edit_training(training_id)) with check (public.can_edit_training(training_id));

-- Group members: you see your own row; the trainer sees their groups.
-- Joining with a code goes through join_cohort(); adding by email through add_member_by_email().
create policy "members: read" on public.cohort_members for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
create policy "members: trainer adds" on public.cohort_members for insert to authenticated
  with check (public.is_cohort_trainer(cohort_id));
create policy "members: update own" on public.cohort_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "members: remove" on public.cohort_members for delete to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke update on public.cohort_members from authenticated;
grant update (hide_name) on public.cohort_members to authenticated;

-- Live sessions
create policy "live: read" on public.live_sessions for select to authenticated
  using (public.is_cohort_trainer(cohort_id) or public.is_cohort_member(cohort_id));
create policy "live: write" on public.live_sessions for all to authenticated
  using (public.is_cohort_trainer(cohort_id)) with check (public.is_cohort_trainer(cohort_id));

-- Attendance: the trainer marks; you see your own.
create policy "attendance: read" on public.attendance for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(public.live_session_cohort(live_session_id)));
create policy "attendance: write" on public.attendance for all to authenticated
  using (public.is_cohort_trainer(public.live_session_cohort(live_session_id)))
  with check (
    public.is_cohort_trainer(public.live_session_cohort(live_session_id))
    and exists (select 1 from public.cohort_members m
                where m.cohort_id = public.live_session_cohort(live_session_id) and m.user_id = attendance.user_id)
  );

-- Lesson progress: you mark your own lessons in your own groups.
create policy "progress: read" on public.lesson_progress for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
create policy "progress: mark" on public.lesson_progress for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.is_cohort_member(cohort_id)
    and public.lesson_training(lesson_id) = public.cohort_training(cohort_id)
  );
create policy "progress: unmark" on public.lesson_progress for delete to authenticated
  using (user_id = auth.uid());
revoke update on public.lesson_progress from authenticated;

-- Assignments
create policy "assignments: read" on public.assignments for select to authenticated
  using (public.can_view_training(public.lesson_training(lesson_id)));
create policy "assignments: write" on public.assignments for all to authenticated
  using (public.can_edit_training(public.lesson_training(lesson_id)))
  with check (public.can_edit_training(public.lesson_training(lesson_id)));

-- Submissions: you and your trainer only.
create policy "submissions: read" on public.submissions for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
create policy "submissions: hand in" on public.submissions for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'submitted' and feedback is null and reviewed_by is null
    and public.is_cohort_member(cohort_id)
    and exists (select 1 from public.assignments a
                where a.id = assignment_id
                  and public.lesson_training(a.lesson_id) = public.cohort_training(cohort_id))
  );
create policy "submissions: update" on public.submissions for update to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id))
  with check (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke update on public.submissions from authenticated;
grant update (text_answer, file_path, status, feedback) on public.submissions to authenticated;

-- Who may change which part of a submission:
--   participant: their answer (not once passed); a "redo" goes back to "submitted"
--   trainer: status and feedback only
create or replace function public.submissions_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_reviewer boolean := public.is_cohort_trainer(new.cohort_id);
begin
  if is_reviewer and new.user_id is distinct from auth.uid() then
    new.text_answer := old.text_answer;
    new.file_path   := old.file_path;
    if new.status is distinct from old.status or new.feedback is distinct from old.feedback then
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
  else
    if old.status = 'pass' then
      raise exception 'This task has already passed and cannot be changed.';
    end if;
    new.feedback    := old.feedback;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
    new.status      := 'submitted';
    new.submitted_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger submissions_guard before update on public.submissions
  for each row execute function public.submissions_guard();

-- Quizzes and questions: participants read; the trainer writes.
create policy "quizzes: read" on public.quizzes for select to authenticated
  using (public.can_view_training(public.module_training(module_id)));
create policy "quizzes: write" on public.quizzes for all to authenticated
  using (public.can_edit_training(public.module_training(module_id)))
  with check (public.can_edit_training(public.module_training(module_id)));

create policy "questions: read" on public.questions for select to authenticated
  using (public.can_view_training(public.quiz_training(quiz_id)));
create policy "questions: write" on public.questions for all to authenticated
  using (public.can_edit_training(public.quiz_training(quiz_id)))
  with check (public.can_edit_training(public.quiz_training(quiz_id)));

-- Answer keys: trainer only. Participants never read this table.
create policy "answer keys: trainer" on public.answer_keys for all to authenticated
  using (public.can_edit_training(public.question_training(question_id)))
  with check (public.can_edit_training(public.question_training(question_id)));

-- Attempts and answers: read only. They are written by start_quiz(), answer_question(),
-- finish_quiz() and review_answer(), which do the marking on the server.
create policy "attempts: read" on public.quiz_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke insert, update, delete on public.quiz_attempts from authenticated;

create policy "answers: read" on public.attempt_answers for select to authenticated
  using (
    (public.attempt_owner_cohort(attempt_id)).owner = auth.uid()
    or public.is_cohort_trainer((public.attempt_owner_cohort(attempt_id)).cohort)
  );
revoke insert, update, delete on public.attempt_answers from authenticated;

-- Points: read only; given by the database.
create policy "xp: read" on public.xp_events for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke insert, update, delete on public.xp_events from authenticated;

-- Badges: built-in ones are visible to all; trainer-made ones to that training.
create policy "badges: read" on public.badges for select to authenticated
  using (training_id is null or public.can_view_training(training_id));
create policy "badges: trainer writes" on public.badges for all to authenticated
  using (training_id is not null and public.can_edit_training(training_id))
  with check (training_id is not null and code is null and public.can_edit_training(training_id));

-- Badges earned: you, and your trainer. Given by the database or award_badge().
create policy "awards: read" on public.badge_awards for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke insert, update, delete on public.badge_awards from authenticated;

-- Certificates: you, and your trainer. Issued by issue_certificate().
create policy "certificates: read" on public.certificates for select to authenticated
  using (user_id = auth.uid() or public.is_cohort_trainer(cohort_id));
revoke insert, update, delete on public.certificates from authenticated;


-- ---------------------------------------------------------------------
-- 11. New accounts, roles and invitations
-- ---------------------------------------------------------------------

-- Creates a profile for every new sign-up. Invited emails become trainers.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  invited boolean;
begin
  select exists (
    select 1 from public.trainer_invitations
    where lower(email) = lower(new.email) and accepted_at is null
  ) into invited;

  insert into public.profiles (id, email, full_name, role, language)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when invited then 'trainer'::public.user_role else 'participant'::public.user_role end,
    case when new.raw_user_meta_data ->> 'language' in ('en', 'fr', 'ar')
         then new.raw_user_meta_data ->> 'language' else 'en' end
  );

  if invited then
    update public.trainer_invitations set accepted_at = now()
    where lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Inviting someone who already has an account makes them a trainer straight away.
create or replace function public.invitation_apply()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set role = 'trainer'
  where lower(email) = lower(new.email) and role = 'participant';
  if found then
    new.accepted_at := now();
  end if;
  return new;
end;
$$;
create trigger invitation_apply before insert on public.trainer_invitations
  for each row execute function public.invitation_apply();

-- Admin only: change someone's role.
create or replace function public.set_user_role(target uuid, new_role public.user_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only the admin can change roles.';
  end if;
  if target = auth.uid() and new_role <> 'admin' then
    raise exception 'You cannot remove your own admin role.';
  end if;
  update public.profiles set role = new_role where id = target;
end;
$$;


-- ---------------------------------------------------------------------
-- 12. Joining groups
-- ---------------------------------------------------------------------

-- A participant joins a group with its code. Returns the group id.
create or replace function public.join_cohort(code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Please log in first.';
  end if;
  select id into c_id from public.cohorts where join_code = upper(trim(code));
  if c_id is null then
    raise exception 'This code does not match any group.';
  end if;
  insert into public.cohort_members (cohort_id, user_id) values (c_id, auth.uid())
  on conflict do nothing;
  return c_id;
end;
$$;

-- The trainer adds someone who already has an account, by email.
create or replace function public.add_member_by_email(c_id uuid, member_email text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  u_id uuid;
begin
  if not public.is_cohort_trainer(c_id) then
    raise exception 'Only this group''s trainer can add people.';
  end if;
  select id into u_id from public.profiles where lower(email) = lower(trim(member_email));
  if u_id is null then
    raise exception 'No account uses this email yet. Ask them to sign up first, or share the join code.';
  end if;
  insert into public.cohort_members (cohort_id, user_id) values (c_id, u_id)
  on conflict do nothing;
  return u_id;
end;
$$;


-- ---------------------------------------------------------------------
-- 13. Points and badges, given automatically
-- ---------------------------------------------------------------------

-- Point values in one place, so they are easy to change later.
create or replace function public.xp_value(reason text)
returns int language sql immutable set search_path = ''
as $$
  select case reason
    when 'lesson_completed'   then 10
    when 'assignment_passed'  then 30
    when 'live_present'       then 20
    when 'live_late'          then 10
    when 'streak_every'       then 3    -- a streak bonus every 3 right answers in a row
    when 'streak_bonus'       then 5
    else 0 end;
$$;

create or replace function public.give_badge(b_code text, u_id uuid, c_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.badge_awards (badge_id, user_id, cohort_id)
  select id, u_id, c_id from public.badges where code = b_code
  on conflict do nothing;
$$;

-- After any points change: check the points badges.
create or replace function public.xp_after_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  total int;
begin
  select coalesce(sum(amount), 0) into total
  from public.xp_events where user_id = new.user_id and cohort_id = new.cohort_id;
  if total >= 100 then perform public.give_badge('xp_100', new.user_id, new.cohort_id); end if;
  if total >= 500 then perform public.give_badge('xp_500', new.user_id, new.cohort_id); end if;
  return null;
end;
$$;
create trigger xp_after_insert after insert or update on public.xp_events
  for each row execute function public.xp_after_insert();

-- Finished a lesson: +10, once per lesson.
create or replace function public.progress_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.xp_events (user_id, cohort_id, amount, reason, source_id)
  values (new.user_id, new.cohort_id, public.xp_value('lesson_completed'), 'lesson_completed', new.lesson_id)
  on conflict do nothing;
  return null;
end;
$$;
create trigger progress_xp after insert on public.lesson_progress
  for each row execute function public.progress_xp();

-- Task passed: +30, once per task. First pass also earns a badge.
create or replace function public.submission_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'pass' and old.status is distinct from 'pass' then
    insert into public.xp_events (user_id, cohort_id, amount, reason, source_id)
    values (new.user_id, new.cohort_id, public.xp_value('assignment_passed'), 'assignment_passed', new.assignment_id)
    on conflict do nothing;
    perform public.give_badge('first_task', new.user_id, new.cohort_id);
  end if;
  return null;
end;
$$;
create trigger submission_xp after update of status on public.submissions
  for each row execute function public.submission_xp();

-- Live session: +20 present, +10 late, 0 absent. Five attended earns a badge.
create or replace function public.attendance_xp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_id uuid := public.live_session_cohort(new.live_session_id);
  pts int := case new.status
               when 'present' then public.xp_value('live_present')
               when 'late' then public.xp_value('live_late')
               else 0 end;
  attended int;
begin
  if pts = 0 then
    delete from public.xp_events
    where user_id = new.user_id and cohort_id = c_id
      and reason = 'live_attendance' and source_id = new.live_session_id;
  else
    insert into public.xp_events (user_id, cohort_id, amount, reason, source_id)
    values (new.user_id, c_id, pts, 'live_attendance', new.live_session_id)
    on conflict (user_id, cohort_id, reason, source_id) do update set amount = excluded.amount;
  end if;

  select count(*) into attended
  from public.attendance a join public.live_sessions s on s.id = a.live_session_id
  where a.user_id = new.user_id and s.cohort_id = c_id and a.status in ('present', 'late');
  if attended >= 5 then perform public.give_badge('attended_5', new.user_id, c_id); end if;
  return null;
end;
$$;
create trigger attendance_xp after insert or update on public.attendance
  for each row execute function public.attendance_xp();

-- The trainer gives one of their own badges to a participant.
create or replace function public.award_badge(b_id uuid, u_id uuid, c_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_cohort_trainer(c_id) then
    raise exception 'Only this group''s trainer can give badges.';
  end if;
  if not exists (select 1 from public.badges b
                 where b.id = b_id and (b.training_id is null or b.training_id = public.cohort_training(c_id))) then
    raise exception 'This badge does not belong to this training.';
  end if;
  if not exists (select 1 from public.cohort_members where cohort_id = c_id and user_id = u_id) then
    raise exception 'This person is not in the group.';
  end if;
  insert into public.badge_awards (badge_id, user_id, cohort_id, awarded_by)
  values (b_id, u_id, c_id, auth.uid())
  on conflict do nothing;
end;
$$;


-- ---------------------------------------------------------------------
-- 14. Playing a quiz (marking happens here, on the server)
-- ---------------------------------------------------------------------

-- Start (or continue) a quiz. Returns the attempt id.
create or replace function public.start_quiz(q_id uuid, c_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  qz public.quizzes;
  open_attempt uuid;
  used int;
  new_id uuid;
begin
  select * into qz from public.quizzes where id = q_id;
  if qz.id is null then
    raise exception 'Quiz not found.';
  end if;
  if not public.is_cohort_member(c_id) or public.quiz_training(q_id) <> public.cohort_training(c_id) then
    raise exception 'You are not in a group for this quiz.';
  end if;

  select id into open_attempt from public.quiz_attempts
  where quiz_id = q_id and cohort_id = c_id and user_id = auth.uid() and status = 'in_progress'
  order by started_at desc limit 1;
  if open_attempt is not null then
    return open_attempt;
  end if;

  select count(*) into used from public.quiz_attempts
  where quiz_id = q_id and cohort_id = c_id and user_id = auth.uid();
  if qz.max_attempts is not null and used >= qz.max_attempts then
    raise exception 'No tries left for this quiz.';
  end if;

  insert into public.quiz_attempts (quiz_id, cohort_id, user_id, attempt_number, max_score)
  values (
    q_id, c_id, auth.uid(), used + 1,
    (select coalesce(sum(points), 0) from public.questions
     where quiz_id = q_id and type not in ('written', 'voice'))
  )
  returning id into new_id;
  return new_id;
end;
$$;

-- Normalise typed text for fill-the-gap marking.
create or replace function public.norm_text(t text, case_sensitive boolean)
returns text language sql immutable set search_path = ''
as $$
  select case when case_sensitive
              then regexp_replace(trim(coalesce(t, '')), '\s+', ' ', 'g')
              else lower(regexp_replace(trim(coalesce(t, '')), '\s+', ' ', 'g')) end;
$$;

-- Mark one answer. Returns what the screen needs:
-- {"correct": true/false/null, "points": n, "bonus": n, "streak": n,
--  "explanation": "...", "correct_answer": {...}, "pending_review": bool, "timed_out": bool}
--
-- "response" shapes by type:
--   multiple_choice: {"choices":["a"]}      true_false: {"value": true}
--   match_pairs:     {"pairs":{"l1":"r2"}}  put_in_order: {"order":["s2","s1"]}
--   fill_gap:        {"gaps":["went"]}      written: {"text":"..."}
--   voice:           use audio_path (file in the "recordings" store)
create or replace function public.answer_question(
  a_id uuid, qu_id uuid, response jsonb, audio_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  att      public.quiz_attempts;
  qz       public.quizzes;
  qu       public.questions;
  ak       public.answer_keys;
  elapsed  int;
  late     boolean := false;
  correct  boolean;
  frac     numeric := 0;
  pts      int := 0;
  bonus_pts int := 0;
  review   boolean := false;
  streak   int;
  gaps     jsonb;
  i        int;
  ok_gap   boolean;
  total    int;
  right_n  int;
begin
  select * into att from public.quiz_attempts where id = a_id for update;
  if att.id is null or att.user_id <> auth.uid() then
    raise exception 'Attempt not found.';
  end if;
  if att.status <> 'in_progress' then
    raise exception 'This attempt is already finished.';
  end if;

  select * into qu from public.questions where id = qu_id;
  if qu.id is null or qu.quiz_id <> att.quiz_id then
    raise exception 'This question is not part of the quiz.';
  end if;
  if exists (select 1 from public.attempt_answers where attempt_id = a_id and question_id = qu_id) then
    raise exception 'You already answered this question.';
  end if;

  select * into qz from public.quizzes where id = att.quiz_id;
  select * into ak from public.answer_keys where question_id = qu_id;
  ak.key := coalesce(ak.key, '{}'::jsonb);

  -- Time since the previous answer (or the start), measured by the server.
  elapsed := (extract(epoch from (now() - att.last_activity_at)) * 1000)::int;
  if qz.timer_enabled and elapsed > (qz.seconds_per_question + 3) * 1000 then
    late := true;   -- 3 seconds' grace for slow connections
  end if;

  case qu.type
    when 'multiple_choice' then
      correct := (select coalesce(array_agg(x order by x), '{}') from jsonb_array_elements_text(response -> 'choices') x)
               = (select coalesce(array_agg(x order by x), '{}') from jsonb_array_elements_text(ak.key -> 'correct') x);
      frac := case when correct then 1 else 0 end;

    when 'true_false' then
      correct := (response -> 'value') = (ak.key -> 'correct');
      frac := case when correct then 1 else 0 end;

    when 'match_pairs' then
      select count(*), count(*) filter (where response -> 'pairs' ->> k = v)
        into total, right_n
      from jsonb_each_text(coalesce(ak.key -> 'pairs', '{}'::jsonb)) as p(k, v);
      correct := total > 0 and right_n = total;
      frac := case when total > 0 then right_n::numeric / total else 0 end;  -- part marks per pair

    when 'put_in_order' then
      correct := (response -> 'order') = (ak.key -> 'order');
      frac := case when correct then 1 else 0 end;

    when 'fill_gap' then
      gaps := coalesce(ak.key -> 'accepted', '[]'::jsonb);
      total := jsonb_array_length(gaps);
      right_n := 0;
      for i in 0 .. total - 1 loop
        select exists (
          select 1 from jsonb_array_elements_text(gaps -> i) acc
          where public.norm_text(acc, coalesce((ak.key ->> 'case_sensitive')::boolean, false))
              = public.norm_text(response -> 'gaps' ->> i, coalesce((ak.key ->> 'case_sensitive')::boolean, false))
        ) into ok_gap;
        if ok_gap then right_n := right_n + 1; end if;
      end loop;
      correct := total > 0 and right_n = total;
      frac := case when total > 0 then right_n::numeric / total else 0 end;  -- part marks per gap

    else  -- written, voice: the trainer marks these
      review := true;
      correct := null;
  end case;

  if not review then
    correct := coalesce(correct, false);
  end if;
  if late and not review then
    correct := false;
    frac := 0;
  end if;

  if not review then
    pts := round(qu.points * frac);
    -- Speed bonus: up to half the question's points, shrinking as time runs out.
    if correct and qz.timer_enabled and qz.speed_bonus then
      bonus_pts := greatest(0, round(qu.points * 0.5 *
                 (1 - least(elapsed, qz.seconds_per_question * 1000)::numeric / (qz.seconds_per_question * 1000))));
    end if;
    -- Streak bonus every 3 right answers in a row.
    streak := case when correct then att.current_streak + 1 else 0 end;
    if correct and streak % public.xp_value('streak_every') = 0 then
      bonus_pts := bonus_pts + public.xp_value('streak_bonus');
    end if;
  else
    streak := att.current_streak;   -- answers waiting for review do not break a streak
  end if;

  insert into public.attempt_answers
    (attempt_id, question_id, response, audio_path, time_taken_ms, timed_out,
     is_correct, points_awarded, bonus_points, needs_review)
  values
    (a_id, qu_id, response, audio_path, elapsed, late,
     correct, pts, bonus_pts, review);

  update public.quiz_attempts set
    score            = score + pts,
    bonus            = bonus + bonus_pts,
    current_streak   = streak,
    best_streak      = greatest(best_streak, streak),
    last_activity_at = now()
  where id = a_id;

  if streak >= 5 then
    perform public.give_badge('streak_5', att.user_id, att.cohort_id);
  end if;

  return jsonb_build_object(
    'correct',        correct,
    'points',         pts,
    'bonus',          bonus_pts,
    'streak',         streak,
    'timed_out',      late,
    'pending_review', review,
    'explanation',    coalesce(ak.explanation, ''),
    'correct_answer', case when review then null else ak.key end
  );
end;
$$;

-- Finish the quiz. Points (score + bonus) go to the leaderboard,
-- but only the part above your best earlier total for this quiz.
create or replace function public.finish_quiz(a_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  att       public.quiz_attempts;
  best      int;
  gained    int;
  auto_n    int;
  auto_ok   int;
begin
  select * into att from public.quiz_attempts where id = a_id for update;
  if att.id is null or att.user_id <> auth.uid() then
    raise exception 'Attempt not found.';
  end if;
  if att.status = 'finished' then
    return jsonb_build_object('score', att.score, 'max_score', att.max_score, 'bonus', att.bonus, 'xp', att.xp_awarded);
  end if;

  select coalesce(max(score + bonus), 0) into best from public.quiz_attempts
  where quiz_id = att.quiz_id and cohort_id = att.cohort_id and user_id = att.user_id
    and status = 'finished';
  gained := greatest(0, att.score + att.bonus - best);

  update public.quiz_attempts
  set status = 'finished', finished_at = now(), xp_awarded = gained
  where id = a_id;

  if gained > 0 then
    insert into public.xp_events (user_id, cohort_id, amount, reason, source_id)
    values (att.user_id, att.cohort_id, gained, 'quiz', a_id);
  end if;

  perform public.give_badge('first_quiz', att.user_id, att.cohort_id);

  -- Perfect score: every auto-marked question answered and fully right (at least 3 of them).
  select count(*) into auto_n from public.questions
  where quiz_id = att.quiz_id and type not in ('written', 'voice');
  select count(*) into auto_ok from public.attempt_answers
  where attempt_id = a_id and needs_review = false and is_correct;
  if auto_n >= 3 and auto_ok = auto_n then
    perform public.give_badge('perfect_score', att.user_id, att.cohort_id);
  end if;

  return jsonb_build_object('score', att.score, 'max_score', att.max_score, 'bonus', att.bonus,
                            'xp', gained, 'best_before', best);
end;
$$;

-- The trainer marks a written or voice answer. Points count once per question:
-- only the part above the best mark this person already had for it.
create or replace function public.review_answer(ans_id uuid, given_points int, comment text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ans    public.attempt_answers;
  att    public.quiz_attempts;
  qu     public.questions;
  best   int;
begin
  select * into ans from public.attempt_answers where id = ans_id for update;
  if ans.id is null then
    raise exception 'Answer not found.';
  end if;
  select * into att from public.quiz_attempts where id = ans.attempt_id;
  if not public.is_cohort_trainer(att.cohort_id) then
    raise exception 'Only this group''s trainer can mark answers.';
  end if;
  select * into qu from public.questions where id = ans.question_id;
  if qu.type not in ('written', 'voice') then
    raise exception 'Only written and voice answers are marked by hand.';
  end if;
  if given_points < 0 or given_points > qu.points then
    raise exception 'Points must be between 0 and %.', qu.points;
  end if;

  select coalesce(max(x.points_awarded), 0) into best
  from public.attempt_answers x
  join public.quiz_attempts a on a.id = x.attempt_id
  where x.question_id = ans.question_id and x.id <> ans.id and x.reviewed_at is not null
    and a.user_id = att.user_id and a.cohort_id = att.cohort_id;

  update public.attempt_answers set
    points_awarded  = given_points,
    is_correct      = given_points * 2 >= qu.points,   -- half marks or more counts as right
    needs_review    = false,
    trainer_comment = comment,
    reviewed_by     = auth.uid(),
    reviewed_at     = now()
  where id = ans_id;

  insert into public.xp_events (user_id, cohort_id, amount, reason, source_id)
  values (att.user_id, att.cohort_id, greatest(0, given_points - best), 'quiz_review', ans_id)
  on conflict (user_id, cohort_id, reason, source_id) do update set amount = excluded.amount;
end;
$$;


-- ---------------------------------------------------------------------
-- 15. Leaderboard
-- ---------------------------------------------------------------------

-- Ranking inside one group. Hidden names come back empty with their member number,
-- so the app can show "Participant 7" (the trainer always sees real names).
create or replace function public.cohort_leaderboard(c_id uuid)
returns table (rank int, member_no int, display_name text, xp int, badges int, is_me boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  trainer boolean := public.is_cohort_trainer(c_id);
begin
  if not trainer then
    if not public.is_cohort_member(c_id) then
      raise exception 'You are not in this group.';
    end if;
    if not (select c.show_leaderboard from public.cohorts c where c.id = c_id) then
      raise exception 'The leaderboard is turned off for this group.';
    end if;
  end if;

  return query
  with totals as (
    select m.user_id, m.hide_name, m.joined_at, p.full_name,
           coalesce((select sum(x.amount) from public.xp_events x
                     where x.user_id = m.user_id and x.cohort_id = c_id), 0)::int as total_xp,
           (select count(*) from public.badge_awards b
            where b.user_id = m.user_id and b.cohort_id = c_id)::int as total_badges
    from public.cohort_members m
    join public.profiles p on p.id = m.user_id
    where m.cohort_id = c_id
  ),
  numbered as (
    select t.*, (row_number() over (order by t.joined_at, t.user_id))::int as n_no
    from totals t
  )
  select (rank() over (order by n.total_xp desc))::int,
         n.n_no,
         case when trainer or n.user_id = auth.uid() or not n.hide_name
              then nullif(n.full_name, '') end,
         n.total_xp,
         n.total_badges,
         n.user_id = auth.uid()
  from numbered n
  order by n.total_xp desc, n.n_no;
end;
$$;


-- ---------------------------------------------------------------------
-- 16. Certificates
-- ---------------------------------------------------------------------

-- Check the training's rule and issue the certificate. The participant or their trainer can call it.
-- Returns the verify code, or explains what is still missing.
create or replace function public.issue_certificate(c_id uuid, u_id uuid default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  who       uuid := coalesce(u_id, auth.uid());
  t         public.trainings;
  held      int;
  attended  int;
  pct       int;
  missing   int;
  quiz_pct  int;
  code      text;
begin
  if who <> auth.uid() and not public.is_cohort_trainer(c_id) then
    raise exception 'Not allowed.';
  end if;
  if not exists (select 1 from public.cohort_members where cohort_id = c_id and user_id = who) then
    raise exception 'This person is not in the group.';
  end if;

  select verify_code into code from public.certificates where cohort_id = c_id and user_id = who;
  if code is not null then
    return code;
  end if;

  select * into t from public.trainings where id = public.cohort_training(c_id);

  -- Attendance at live sessions that have already started.
  select count(*) into held from public.live_sessions where cohort_id = c_id and starts_at <= now();
  select count(*) into attended
  from public.attendance a join public.live_sessions s on s.id = a.live_session_id
  where s.cohort_id = c_id and s.starts_at <= now() and a.user_id = who and a.status in ('present', 'late');
  pct := case when held = 0 then 100 else (attended * 100) / held end;
  if pct < t.cert_min_attendance then
    raise exception 'Attendance is %, the certificate needs %.', pct || '%', t.cert_min_attendance || '%';
  end if;

  if t.cert_require_all_tasks then
    select count(*) into missing
    from public.assignments a
    join public.lessons l on l.id = a.lesson_id
    join public.modules m on m.id = l.module_id
    where m.training_id = t.id
      and not exists (select 1 from public.submissions s
                      where s.assignment_id = a.id and s.cohort_id = c_id
                        and s.user_id = who and s.status = 'pass');
    if missing > 0 then
      raise exception '% task(s) still need a pass.', missing;
    end if;
  end if;

  if t.cert_min_quiz_percent is not null then
    select coalesce(avg(best_pct), 0)::int into quiz_pct from (
      select q.id, coalesce(max(case when a.max_score > 0 then least(100, a.score * 100 / a.max_score) end), 0) as best_pct
      from public.quizzes q
      join public.modules m on m.id = q.module_id
      left join public.quiz_attempts a
        on a.quiz_id = q.id and a.cohort_id = c_id and a.user_id = who and a.status = 'finished'
      where m.training_id = t.id
      group by q.id
    ) s;
    if quiz_pct < t.cert_min_quiz_percent then
      raise exception 'Quiz average is %, the certificate needs %.', quiz_pct || '%', t.cert_min_quiz_percent || '%';
    end if;
  end if;

  insert into public.certificates (cohort_id, user_id, participant_name, training_title, hours)
  select c_id, who, coalesce(nullif(p.full_name, ''), p.email), t.title, t.hours
  from public.profiles p where p.id = who
  returning verify_code into code;
  return code;
end;
$$;

-- Anyone (even without an account) can check a certificate code.
create or replace function public.verify_certificate(code text)
returns table (participant_name text, training_title text, hours numeric, issued_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select participant_name, training_title, hours, issued_at
  from public.certificates where verify_code = upper(trim(code));
$$;


-- ---------------------------------------------------------------------
-- 17. Who may call which function
-- ---------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
grant execute on function public.verify_certificate(text) to anon;

-- Internal helpers that the app never needs to call directly.
revoke execute on function public.give_badge(text, uuid, uuid) from authenticated;
revoke execute on function public.handle_new_user() from authenticated;


-- ---------------------------------------------------------------------
-- 18. File stores (all private)
--   lesson-files/<training id>/...            trainer uploads, group members read
--   submissions/<group id>/<user id>/...      participant uploads, they + trainer read
--   recordings/<group id>/<user id>/...       voice answers, same as submissions
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('lesson-files', 'lesson-files', false, 52428800, null),
  ('submissions',  'submissions',  false, 20971520, null),
  ('recordings',   'recordings',   false, 10485760,
     array['audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/x-m4a'])
on conflict (id) do nothing;

create policy "lesson files: read" on storage.objects for select to authenticated
  using (bucket_id = 'lesson-files'
         and public.can_view_training(public.try_uuid((storage.foldername(name))[1])));
create policy "lesson files: upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'lesson-files'
              and public.can_edit_training(public.try_uuid((storage.foldername(name))[1])));
create policy "lesson files: change" on storage.objects for update to authenticated
  using (bucket_id = 'lesson-files'
         and public.can_edit_training(public.try_uuid((storage.foldername(name))[1])));
create policy "lesson files: delete" on storage.objects for delete to authenticated
  using (bucket_id = 'lesson-files'
         and public.can_edit_training(public.try_uuid((storage.foldername(name))[1])));

create policy "work files: read" on storage.objects for select to authenticated
  using (bucket_id in ('submissions', 'recordings')
         and (public.try_uuid((storage.foldername(name))[2]) = auth.uid()
              or public.is_cohort_trainer(public.try_uuid((storage.foldername(name))[1]))));
create policy "work files: upload" on storage.objects for insert to authenticated
  with check (bucket_id in ('submissions', 'recordings')
              and public.try_uuid((storage.foldername(name))[2]) = auth.uid()
              and public.is_cohort_member(public.try_uuid((storage.foldername(name))[1])));
create policy "work files: delete own" on storage.objects for delete to authenticated
  using (bucket_id in ('submissions', 'recordings')
         and public.try_uuid((storage.foldername(name))[2]) = auth.uid());

-- Done.
