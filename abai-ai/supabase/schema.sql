-- ABAI AI — Supabase (PostgreSQL) схемасы
-- Supabase Dashboard → SQL Editor ішінде толық орындаңыз.

create extension if not exists "pgcrypto";

-- ─── Профильдер ───────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null check (role in ('student','teacher')),
  grade int check (grade between 5 and 11),
  points int not null default 0,
  achievements text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Тіркелгенде профильді автоматты құру
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, role, grade)
  values (
    new.id, lower(new.email),
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    nullif(new.raw_user_meta_data->>'grade','')::int
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── Сыныптар ────────────────────────────────────────────────
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  grade int not null check (grade between 5 and 11),
  code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id uuid references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

-- ─── Тапсырмалар ─────────────────────────────────────────────
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('lesson','test','custom-test','essay')),
  ref_id text not null,
  note text,
  due_date date,
  created_at timestamptz not null default now()
);

-- ─── Мұғалім құрастырған тесттер ─────────────────────────────
create table if not exists public.custom_tests (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'Мұғалім тесті',
  grade int,
  time_limit_sec int,
  questions jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- ─── Нәтижелер ───────────────────────────────────────────────
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  test_id text not null,
  test_title text not null,
  category text not null,
  score numeric not null,
  max_score numeric not null,
  percent int not null,
  duration_sec int not null default 0,
  assignment_id uuid references public.assignments(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists results_user_idx on public.results(user_id, created_at desc);

-- ─── Жазба жұмыстар (эссе, шығармашылық, талдау) ─────────────
create table if not exists public.essays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  title text not null,
  content text not null,
  feedback jsonb,
  created_at timestamptz not null default now()
);

-- ─── Көмекші функциялар ──────────────────────────────────────
create or replace function public.is_teacher_of(student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from class_members m join classes c on c.id = m.class_id
    where m.student_id = student and c.teacher_id = auth.uid()
  );
$$;

create or replace function public.join_class(class_code text) returns public.classes
language plpgsql security definer set search_path = public as $$
declare c public.classes;
begin
  select * into c from classes where code = upper(class_code);
  if not found then raise exception 'Мұндай кодпен сынып табылмады'; end if;
  insert into class_members(class_id, student_id) values (c.id, auth.uid()) on conflict do nothing;
  return c;
end $$;

create or replace function public.add_student_by_email(p_class_id uuid, p_email text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if not exists (select 1 from classes where id = p_class_id and teacher_id = auth.uid()) then
    raise exception 'Бұл сыныпқа рұқсатыңыз жоқ';
  end if;
  select * into p from profiles where email = lower(p_email) and role = 'student';
  if not found then raise exception 'Бұл email-мен тіркелген оқушы табылмады'; end if;
  insert into class_members(class_id, student_id) values (p_class_id, p.id) on conflict do nothing;
  return p;
end $$;

-- ─── Row Level Security ──────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.assignments enable row level security;
alter table public.custom_tests enable row level security;
alter table public.results enable row level security;
alter table public.essays enable row level security;

create policy "profile: own or teacher" on public.profiles for select
  using (id = auth.uid() or public.is_teacher_of(id));
create policy "profile: update own" on public.profiles for update using (id = auth.uid());

create policy "classes: teacher all" on public.classes for all
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "classes: member read" on public.classes for select
  using (exists (select 1 from public.class_members m where m.class_id = id and m.student_id = auth.uid()));

create policy "members: teacher manage" on public.class_members for all
  using (exists (select 1 from public.classes c where c.id = class_id and c.teacher_id = auth.uid()));
create policy "members: student read own" on public.class_members for select using (student_id = auth.uid());
create policy "members: student leave" on public.class_members for delete using (student_id = auth.uid());

create policy "assignments: teacher all" on public.assignments for all
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy "assignments: student read" on public.assignments for select
  using (exists (select 1 from public.class_members m where m.class_id = assignments.class_id and m.student_id = auth.uid()));

create policy "tests: author all" on public.custom_tests for all
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "tests: assigned read" on public.custom_tests for select
  using (exists (
    select 1 from public.assignments a join public.class_members m on m.class_id = a.class_id
    where a.ref_id = custom_tests.id::text and m.student_id = auth.uid()
  ));

create policy "results: own insert" on public.results for insert with check (user_id = auth.uid());
create policy "results: own or teacher read" on public.results for select
  using (user_id = auth.uid() or public.is_teacher_of(user_id));

create policy "essays: own all" on public.essays for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "essays: teacher read" on public.essays for select using (public.is_teacher_of(user_id));
