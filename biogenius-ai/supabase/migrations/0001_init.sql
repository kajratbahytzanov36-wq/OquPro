-- ════════════════════════════════════════════════════════════════
-- BIOGENIUS AI — Supabase дерекқор сұлбасы және RLS саясаттары
-- ════════════════════════════════════════════════════════════════
-- Қағидалар:
--  • Оқушы тек өз жеке деректерін және өзі мүше сыныптың мазмұнын көреді.
--  • Мұғалім тек өз сыныптарын және сол сынып оқушыларының деректерін басқарады.
--  • Әкімші (admin) рөлін тек дерекқор деңгейінде беруге болады.
--  • BIO POINTS бір көзден (source_key) екі рет алынбайды — UNIQUE шектеу.

create extension if not exists "pgcrypto";

-- ─── 1. PROFILES ──────────────────────────────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null check (char_length(full_name) between 2 and 80),
  role        text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  grade       smallint not null default 8 check (grade between 7 and 11),
  school      text,
  avatar_hue  smallint not null default 160,
  created_at  timestamptz not null default now()
);

-- ─── 2. CLASSES және STUDENTS (сынып мүшелігі) ────────────────────
create table public.classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles (id) on delete cascade,
  name        text not null check (char_length(name) between 2 and 60),
  grade       smallint not null check (grade between 7 and 11),
  join_code   text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  created_at  timestamptz not null default now()
);
create index on public.classes (teacher_id);

create table public.students (
  class_id    uuid not null references public.classes (id) on delete cascade,
  student_id  uuid not null references public.profiles (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (class_id, student_id)
);
create index on public.students (student_id);

-- ─── 3. TOPICS және LESSONS (мұғалім өңдейтін оқу мазмұны) ────────
-- Кірістірілген тақырыптар кодта сақталады; бұл кестелерде тек
-- мұғалімнің өзгерістері (override) және жаңа тақырыптары болады.
create table public.topics (
  id          text primary key,
  grade       smallint not null check (grade between 7 and 11),
  ord         smallint not null default 100,
  title       text not null,
  section     text not null default 'Мұғалім қосқан',
  is_custom   boolean not null default false,
  created_by  uuid references public.profiles (id) on delete set null,
  updated_at  timestamptz not null default now()
);

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  topic_id    text not null unique references public.topics (id) on delete cascade,
  summary     text[] not null default '{}',
  objectives  text[] not null default '{}',
  key_terms   jsonb not null default '[]',
  facts       text[] not null default '{}',
  updated_by  uuid references public.profiles (id) on delete set null,
  updated_at  timestamptz not null default now()
);

create table public.lesson_progress (
  user_id      uuid not null references public.profiles (id) on delete cascade,
  topic_id     text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

-- ─── 4. QUIZZES, QUESTIONS, QUIZ_ATTEMPTS ─────────────────────────
create table public.quizzes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 120),
  grade       smallint not null check (grade between 7 and 11),
  topic_id    text,
  created_at  timestamptz not null default now()
);

create table public.questions (
  id          uuid primary key default gen_random_uuid(),
  quiz_id     uuid not null references public.quizzes (id) on delete cascade,
  ord         smallint not null default 0,
  type        text not null check (type in ('mcq', 'tf', 'match', 'image', 'fill', 'short')),
  payload     jsonb not null
);
create index on public.questions (quiz_id);

create table public.quiz_attempts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  quiz_id         text not null,
  quiz_title      text not null,
  grade           smallint,
  topic_ids       text[] not null default '{}',
  score           numeric(6,2) not null check (score >= 0),
  total           smallint not null check (total > 0),
  percent         smallint not null check (percent between 0 and 100),
  duration_sec    integer not null default 0,
  topic_breakdown jsonb not null default '{}',
  created_at      timestamptz not null default now(),
  check (score <= total)
);
create index on public.quiz_attempts (user_id, created_at desc);

-- ─── 5. LAB_RESULTS, RESEARCH_PROJECTS ────────────────────────────
create table public.lab_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  lab_id      text not null,
  lab_title   text not null,
  rows        jsonb not null default '[]',
  conclusion  text not null default '',
  created_at  timestamptz not null default now()
);
create index on public.lab_results (user_id);

create table public.research_projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 150),
  question    text not null default '',
  hypothesis  text not null default '',
  objectives  text not null default '',
  methodology text not null default '',
  data        jsonb not null default '[]',
  results     text not null default '',
  conclusion  text not null default '',
  status      text not null default 'draft' check (status in ('draft', 'completed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.research_projects (user_id);

-- ─── 6. ACHIEVEMENTS, STUDENT_POINTS, USER_STATE ──────────────────
create table public.achievements (
  user_id        uuid not null references public.profiles (id) on delete cascade,
  achievement_id text not null,
  earned_at      timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table public.student_points (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  source_key  text not null,
  source      text not null check (source in ('lesson', 'quiz', 'lab', 'challenge', 'research')),
  points      smallint not null,
  label       text not null default '',
  created_at  timestamptz not null default now(),
  -- Қайталап марапаттауға тыйым
  unique (user_id, source_key),
  -- Ұпай мөлшерін клиент өзгерте алмайды
  check (
    (source = 'lesson'    and points = 10)  or
    (source = 'quiz'      and points = 20)  or
    (source = 'lab'       and points = 30)  or
    (source = 'challenge' and points = 40)  or
    (source = 'research'  and points = 100)
  )
);
create index on public.student_points (user_id);

create table public.user_state (
  user_id        uuid primary key references public.profiles (id) on delete cascade,
  quest_progress jsonb not null default '{}',
  flags          jsonb not null default '{}',
  activity       jsonb not null default '[]',
  updated_at     timestamptz not null default now()
);

create table public.ai_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null check (char_length(content) <= 8000),
  mode        text check (mode in ('live', 'demo')),
  created_at  timestamptz not null default now()
);
create index on public.ai_messages (user_id, created_at);

-- ─── 7. ASSIGNMENTS, SUBMISSIONS ──────────────────────────────────
create table public.assignments (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes (id) on delete cascade,
  teacher_id  uuid not null references public.profiles (id) on delete cascade,
  type        text not null check (type in ('lesson', 'quiz', 'homework')),
  title       text not null check (char_length(title) between 3 and 150),
  description text not null default '',
  topic_id    text,
  quiz_id     uuid references public.quizzes (id) on delete set null,
  due_date    date not null,
  created_at  timestamptz not null default now()
);
create index on public.assignments (class_id);

create table public.submissions (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id    uuid not null references public.profiles (id) on delete cascade,
  content       text not null check (char_length(content) between 1 and 5000),
  status        text not null default 'submitted' check (status in ('submitted', 'graded')),
  score         smallint check (score between 0 and 100),
  feedback      text,
  submitted_at  timestamptz not null default now(),
  unique (assignment_id, student_id)
);

-- ════════════════════════════════════════════════════════════════
-- Көмекші функциялар (SECURITY DEFINER — RLS рекурсиясынсыз)
-- ════════════════════════════════════════════════════════════════
create or replace function public.current_role_name() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_teacher() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('teacher', 'admin') from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.owns_class(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where id = p_class and teacher_id = auth.uid())
$$;

create or replace function public.is_class_member(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.students where class_id = p_class and student_id = auth.uid())
$$;

create or replace function public.teaches_student(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.students s join public.classes c on c.id = s.class_id
    where s.student_id = p_student and c.teacher_id = auth.uid()
  )
$$;

create or replace function public.is_my_teacher(p_teacher uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.students s join public.classes c on c.id = s.class_id
    where s.student_id = auth.uid() and c.teacher_id = p_teacher
  )
$$;

-- Жаңа пайдаланушы → профиль (admin рөлін тіркелу кезінде алуға болмайды)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_role text := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  v_grade int := coalesce(nullif(new.raw_user_meta_data ->> 'grade', '')::int, 8);
begin
  if v_role not in ('student', 'teacher') then v_role := 'student'; end if;
  if v_grade not between 7 and 11 then v_grade := 8; end if;
  insert into public.profiles (id, email, full_name, role, grade, school)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    v_role,
    v_grade,
    new.raw_user_meta_data ->> 'school'
  );
  insert into public.user_state (user_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Рөлді тек әкімші өзгерте алады
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Рөлді тек әкімші өзгерте алады';
  end if;
  if new.email is distinct from old.email and not public.is_admin() then
    new.email := old.email;
  end if;
  return new;
end $$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_profile_role();

-- Сыныпқа код арқылы қосылу (оқушы)
create or replace function public.join_class(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_class uuid;
begin
  select id into v_class from public.classes where join_code = upper(trim(p_code));
  if v_class is null then raise exception 'Сынып коды табылмады'; end if;
  insert into public.students (class_id, student_id) values (v_class, auth.uid())
  on conflict do nothing;
  return v_class;
end $$;

-- Мұғалім оқушыны email арқылы қосады
create or replace function public.add_student_by_email(p_class uuid, p_email text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_student uuid;
begin
  if not public.owns_class(p_class) then raise exception 'Бұл сынып сізге тиесілі емес'; end if;
  select id into v_student from public.profiles where lower(email) = lower(trim(p_email)) and role = 'student';
  if v_student is null then raise exception 'Бұл email-мен тіркелген оқушы табылмады'; end if;
  insert into public.students (class_id, student_id) values (p_class, v_student) on conflict do nothing;
  return v_student;
end $$;

-- Оқушы бағаны өзі қоя алмайды
create or replace function public.guard_submission() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_class uuid;
begin
  select class_id into v_class from public.assignments where id = new.assignment_id;
  if public.owns_class(v_class) or public.is_admin() then
    return new; -- мұғалім бағалай алады
  end if;
  -- оқушы: тек мазмұнды өзгерте алады, баға өшіріледі
  if tg_op = 'UPDATE' and old.status = 'graded' then
    raise exception 'Бағаланған жұмысты өзгертуге болмайды';
  end if;
  new.status := 'submitted';
  new.score := null;
  new.feedback := null;
  return new;
end $$;

create trigger submissions_guard
  before insert or update on public.submissions
  for each row execute function public.guard_submission();

-- ════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════════
alter table public.profiles          enable row level security;
alter table public.classes           enable row level security;
alter table public.students          enable row level security;
alter table public.topics            enable row level security;
alter table public.lessons           enable row level security;
alter table public.lesson_progress   enable row level security;
alter table public.quizzes           enable row level security;
alter table public.questions         enable row level security;
alter table public.quiz_attempts     enable row level security;
alter table public.lab_results       enable row level security;
alter table public.research_projects enable row level security;
alter table public.achievements      enable row level security;
alter table public.student_points    enable row level security;
alter table public.user_state        enable row level security;
alter table public.ai_messages       enable row level security;
alter table public.assignments       enable row level security;
alter table public.submissions       enable row level security;

-- profiles
create policy "profiles: өзін көреді" on public.profiles for select
  using (id = auth.uid() or public.teaches_student(id) or public.is_my_teacher(id) or public.is_admin());
create policy "profiles: өзін өңдейді" on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- classes
create policy "classes: көру" on public.classes for select
  using (teacher_id = auth.uid() or public.is_class_member(id) or public.is_admin());
create policy "classes: мұғалім құрады" on public.classes for insert
  with check (teacher_id = auth.uid() and public.is_teacher());
create policy "classes: мұғалім өңдейді" on public.classes for update
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "classes: мұғалім өшіреді" on public.classes for delete
  using (teacher_id = auth.uid() or public.is_admin());

-- students (мүшелік)
create policy "students: көру" on public.students for select
  using (student_id = auth.uid() or public.owns_class(class_id) or public.is_admin());
create policy "students: мұғалім қосады" on public.students for insert
  with check (public.owns_class(class_id));
create policy "students: шығару" on public.students for delete
  using (public.owns_class(class_id) or student_id = auth.uid());

-- topics, lessons: барлық тіркелгендер оқиды, мұғалім өңдейді
create policy "topics: оқу" on public.topics for select using (auth.uid() is not null);
create policy "topics: мұғалім қосады" on public.topics for insert with check (public.is_teacher());
create policy "topics: мұғалім өңдейді" on public.topics for update using (public.is_teacher()) with check (public.is_teacher());
create policy "topics: автор өшіреді" on public.topics for delete using (created_by = auth.uid() or public.is_admin());
create policy "lessons: оқу" on public.lessons for select using (auth.uid() is not null);
create policy "lessons: мұғалім қосады" on public.lessons for insert with check (public.is_teacher());
create policy "lessons: мұғалім өңдейді" on public.lessons for update using (public.is_teacher()) with check (public.is_teacher());

-- Жеке деректер кестелері: иесі толық, мұғалім тек оқиды
create policy "lesson_progress: көру" on public.lesson_progress for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "lesson_progress: өзі қосады" on public.lesson_progress for insert with check (user_id = auth.uid());

create policy "quiz_attempts: көру" on public.quiz_attempts for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "quiz_attempts: өзі қосады" on public.quiz_attempts for insert with check (user_id = auth.uid());

create policy "lab_results: көру" on public.lab_results for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "lab_results: өзі қосады" on public.lab_results for insert with check (user_id = auth.uid());

create policy "research: көру" on public.research_projects for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "research: өзі қосады" on public.research_projects for insert with check (user_id = auth.uid());
create policy "research: өзі өңдейді" on public.research_projects for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "research: өзі өшіреді" on public.research_projects for delete using (user_id = auth.uid());

create policy "achievements: көру" on public.achievements for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "achievements: өзі қосады" on public.achievements for insert with check (user_id = auth.uid());

create policy "points: көру" on public.student_points for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "points: өзі қосады" on public.student_points for insert with check (user_id = auth.uid());
-- UPDATE / DELETE саясаты жоқ → ұпайды өзгертуге немесе өшіруге болмайды

create policy "user_state: көру" on public.user_state for select
  using (user_id = auth.uid() or public.teaches_student(user_id) or public.is_admin());
create policy "user_state: өзі қосады" on public.user_state for insert with check (user_id = auth.uid());
create policy "user_state: өзі өңдейді" on public.user_state for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "ai_messages: тек өзі" on public.ai_messages for select using (user_id = auth.uid());
create policy "ai_messages: өзі қосады" on public.ai_messages for insert with check (user_id = auth.uid());
create policy "ai_messages: өзі өшіреді" on public.ai_messages for delete using (user_id = auth.uid());

-- quizzes / questions
create policy "quizzes: көру" on public.quizzes for select
  using (
    teacher_id = auth.uid() or public.is_admin() or public.is_my_teacher(teacher_id)
  );
create policy "quizzes: мұғалім құрады" on public.quizzes for insert with check (teacher_id = auth.uid() and public.is_teacher());
create policy "quizzes: мұғалім өңдейді" on public.quizzes for update using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "quizzes: мұғалім өшіреді" on public.quizzes for delete using (teacher_id = auth.uid());

create policy "questions: көру" on public.questions for select
  using (exists (select 1 from public.quizzes q where q.id = quiz_id
    and (q.teacher_id = auth.uid() or public.is_admin() or public.is_my_teacher(q.teacher_id))));
create policy "questions: мұғалім басқарады" on public.questions for all
  using (exists (select 1 from public.quizzes q where q.id = quiz_id and q.teacher_id = auth.uid()))
  with check (exists (select 1 from public.quizzes q where q.id = quiz_id and q.teacher_id = auth.uid()));

-- assignments
create policy "assignments: көру" on public.assignments for select
  using (public.owns_class(class_id) or public.is_class_member(class_id) or public.is_admin());
create policy "assignments: мұғалім құрады" on public.assignments for insert
  with check (teacher_id = auth.uid() and public.owns_class(class_id));
create policy "assignments: мұғалім өңдейді" on public.assignments for update
  using (public.owns_class(class_id)) with check (public.owns_class(class_id));
create policy "assignments: мұғалім өшіреді" on public.assignments for delete using (public.owns_class(class_id));

-- submissions
create policy "submissions: көру" on public.submissions for select
  using (
    student_id = auth.uid()
    or exists (select 1 from public.assignments a where a.id = assignment_id and public.owns_class(a.class_id))
    or public.is_admin()
  );
create policy "submissions: оқушы тапсырады" on public.submissions for insert
  with check (
    student_id = auth.uid()
    and exists (select 1 from public.assignments a where a.id = assignment_id and public.is_class_member(a.class_id))
  );
create policy "submissions: өңдеу" on public.submissions for update
  using (
    student_id = auth.uid()
    or exists (select 1 from public.assignments a where a.id = assignment_id and public.owns_class(a.class_id))
  );

-- Функцияларды тек тіркелген пайдаланушылар шақырады
revoke execute on function public.join_class(text) from public, anon;
revoke execute on function public.add_student_by_email(uuid, text) from public, anon;
grant execute on function public.join_class(text) to authenticated;
grant execute on function public.add_student_by_email(uuid, text) to authenticated;
