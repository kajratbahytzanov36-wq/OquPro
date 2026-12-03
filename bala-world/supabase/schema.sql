-- BALA WORLD — Supabase / PostgreSQL схемасы және Row Level Security ережелері
create type user_role as enum ('student', 'teacher', 'parent', 'admin');

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 60),
  role user_role not null default 'student',
  grade smallint check (grade between 1 and 4),
  avatar text default '🧒',
  created_at timestamptz default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 40),
  grade smallint not null check (grade between 1 and 4)
);

create table public.class_members (
  class_id uuid references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  primary key (class_id, student_id)
);

create table public.parent_links (
  parent_id uuid references public.profiles(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  primary key (parent_id, student_id)
);

create table public.subjects (
  id text primary key, name text not null, color text, image_path text
);

create table public.topics (
  id text primary key,
  subject_id text references public.subjects(id),
  grade smallint check (grade between 1 and 4),
  quarter smallint check (quarter between 1 and 4),
  section text, title text not null, goal text, level text, emoji text
);

create table public.progress (
  user_id uuid references public.profiles(id) on delete cascade,
  topic_id text not null,
  score int not null check (score >= 0),
  total int not null check (total > 0 and score <= total),
  stars smallint check (stars between 0 and 3),
  mistakes jsonb default '[]',
  updated_at timestamptz default now(),
  primary key (user_id, topic_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  topic_id text not null, due date, note text check (char_length(note) <= 140)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 400),
  created_at timestamptz default now()
);

-- Көмекші функциялар
create or replace function public.my_role() returns user_role language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.teaches(student uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from class_members m join classes c on c.id = m.class_id where m.student_id = student and c.teacher_id = auth.uid()) $$;

create or replace function public.is_parent_of(student uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from parent_links where parent_id = auth.uid() and student_id = student) $$;

-- Тіркелгенде профиль құру (рөл тек student/parent/teacher, admin — тек қолмен)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role, grade)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Оқушы'),
          case when new.raw_user_meta_data->>'role' in ('student','parent','teacher') then (new.raw_user_meta_data->>'role')::user_role else 'student' end,
          nullif(new.raw_user_meta_data->>'grade','')::smallint);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.parent_links enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.progress enable row level security;
alter table public.assignments enable row level security;
alter table public.messages enable row level security;

-- Профиль: өзі, оның мұғалімі, ата-анасы, әкімші көреді. Рөлді тек әкімші өзгертеді.
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.teaches(id) or public.is_parent_of(id) or public.my_role() = 'admin');
create policy profiles_update_self on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy profiles_admin on public.profiles for all using (public.my_role() = 'admin');

-- Пәндер мен тақырыптар: барлығы оқиды, тек әкімші өзгертеді
create policy subjects_read on public.subjects for select using (true);
create policy subjects_admin on public.subjects for all using (public.my_role() = 'admin');
create policy topics_read on public.topics for select using (true);
create policy topics_admin on public.topics for all using (public.my_role() = 'admin');

-- Прогресс: оқушы тек өзінікін жазады/оқиды; мұғалім өз оқушыларын, ата-ана өз баласын оқиды
create policy progress_own on public.progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy progress_teacher on public.progress for select using (public.teaches(user_id));
create policy progress_parent on public.progress for select using (public.is_parent_of(user_id));
create policy progress_admin on public.progress for select using (public.my_role() = 'admin');

-- Сыныптар: мұғалім өз сыныптарын басқарады, оқушы өз сыныбын көреді
create policy classes_teacher on public.classes for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid() and public.my_role() = 'teacher');
create policy classes_student on public.classes for select using (exists (select 1 from class_members m where m.class_id = id and m.student_id = auth.uid()));
create policy members_teacher on public.class_members for all using (exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid()));
create policy members_self on public.class_members for select using (student_id = auth.uid());
create policy links_parent on public.parent_links for select using (parent_id = auth.uid());
create policy links_admin on public.parent_links for all using (public.my_role() = 'admin');

create policy assign_teacher on public.assignments for all using (exists (select 1 from classes c where c.id = class_id and c.teacher_id = auth.uid()));
create policy assign_student on public.assignments for select using (exists (select 1 from class_members m where m.class_id = assignments.class_id and m.student_id = auth.uid()));

create policy msg_teacher on public.messages for all using (teacher_id = auth.uid()) with check (teacher_id = auth.uid() and public.teaches(student_id));
create policy msg_parent on public.messages for select using (public.is_parent_of(student_id));

-- Storage: 'images' бакеті — оқу баршаға, жүктеу тек әкімшіге
-- insert into storage.buckets (id, name, public) values ('images', 'images', true);
-- create policy images_read on storage.objects for select using (bucket_id = 'images');
-- create policy images_admin on storage.objects for insert with check (bucket_id = 'images' and public.my_role() = 'admin');
