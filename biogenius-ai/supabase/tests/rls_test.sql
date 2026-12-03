-- RLS тексеру сценарийі (жергілікті Postgres-те auth stub-пен іске қосылады:
--   scripts/test-db.sh). Әр тексеру сәтсіз болса — exception.
set client_min_messages = warning;

insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1', 't@x.kz', '{"full_name":"Мұғалім","role":"teacher"}'),
 ('00000000-0000-0000-0000-0000000000a2', 'teacher2@x.kz', '{"full_name":"Басқа мұғалім","role":"teacher"}'),
 ('00000000-0000-0000-0000-0000000000b1', 's1@x.kz', '{"full_name":"Оқушы Бір","role":"student","grade":"8"}'),
 ('00000000-0000-0000-0000-0000000000b2', 's2@x.kz', '{"full_name":"Оқушы Екі","role":"admin"}');

do $$ begin
  assert (select role from public.profiles where email='s2@x.kz') = 'student', 'admin рөлін тіркелуде алуға болмауы керек';
end $$;

grant usage on schema public to authenticated;
grant all on all tables in schema public to authenticated;

-- Мұғалім сынып құрып, оқушыны қосады
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
insert into public.classes (id, teacher_id, name, grade, join_code) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', '8А', 8, 'ABC123');
select public.add_student_by_email('10000000-0000-0000-0000-000000000001', 's1@x.kz');
insert into public.assignments (class_id, teacher_id, type, title, due_date) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', 'homework', 'Үй жұмысы', current_date);

-- Оқушы 1: ұпай алады, қайталап ала алмайды, ұпай мөлшерін өзгерте алмайды
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b1', false);
insert into public.student_points (user_id, source_key, source, points) values ('00000000-0000-0000-0000-0000000000b1', 'lesson:g8-heart', 'lesson', 10);
do $$ begin
  begin
    insert into public.student_points (user_id, source_key, source, points) values ('00000000-0000-0000-0000-0000000000b1', 'lesson:g8-heart', 'lesson', 10);
    raise exception 'FAIL: қайталанған ұпай қабылданды';
  exception when unique_violation then null; end;
  begin
    insert into public.student_points (user_id, source_key, source, points) values ('00000000-0000-0000-0000-0000000000b1', 'lesson:x', 'lesson', 999);
    raise exception 'FAIL: жалған ұпай мөлшері қабылданды';
  exception when check_violation then null; end;
  begin
    insert into public.student_points (user_id, source_key, source, points) values ('00000000-0000-0000-0000-0000000000b2', 'lesson:y', 'lesson', 10);
    raise exception 'FAIL: басқа оқушыға ұпай жазылды';
  exception when insufficient_privilege then null; end;
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: оқушы өз рөлін өзгертті';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;
insert into public.submissions (assignment_id, student_id, content, score, status)
  select id, auth.uid(), 'Жауабым', 100, 'graded' from public.assignments limit 1;
do $$ begin
  assert (select score from public.submissions limit 1) is null, 'оқушы өзіне баға қоя алмауы керек';
  assert (select count(*) from public.classes) = 1, 'оқушы өз сыныбын көруі керек';
end $$;

-- Оқушы 2: оқушы 1-дің деректерін көрмейді, сыныпты көрмейді
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);
do $$ begin
  assert (select count(*) from public.student_points) = 0, 'FAIL: бөтен ұпайлар көрінді';
  assert (select count(*) from public.classes) = 0, 'FAIL: бөтен сынып көрінді';
  assert (select count(*) from public.submissions) = 0, 'FAIL: бөтен жұмыс көрінді';
  assert (select count(*) from public.profiles) = 1, 'FAIL: бөтен профильдер көрінді';
end $$;

-- Басқа мұғалім: бөтен сыныптың оқушыларын көрмейді
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a2', false);
do $$ begin
  assert (select count(*) from public.student_points) = 0, 'FAIL: бөтен мұғалім ұпайларды көрді';
  assert (select count(*) from public.classes) = 0, 'FAIL: бөтен мұғалім сыныпты көрді';
  begin
    perform public.add_student_by_email('10000000-0000-0000-0000-000000000001', 's2@x.kz');
    raise exception 'FAIL: бөтен сыныпқа оқушы қосылды';
  exception when raise_exception then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;
end $$;

-- Сынып мұғалімі: өз оқушысының ұпайын көреді, бағалай алады
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
update public.submissions set score = 90, status = 'graded', feedback = 'Жақсы';
do $$ begin
  assert (select count(*) from public.student_points) = 1, 'FAIL: мұғалім оқушы ұпайын көрмеді';
  assert (select score from public.submissions limit 1) = 90, 'FAIL: мұғалім бағалай алмады';
end $$;
reset role;
select 'RLS_TESTS_PASSED' as result;
