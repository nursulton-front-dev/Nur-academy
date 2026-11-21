-- Minimal test data for the local integration check (synthetic, not production content).
-- Informatika course with 2 modules / 3 lessons and 25 published questions in the
-- domain used by topic test t1 (axborot_savodxonlik), each with a server-side key.

insert into public.courses (id, slug, title, description, price, is_published, order_index, exam_duration_minutes)
values ('0a7e57a7-0000-4000-8000-000000000001', 'attestatsiya', 'Informatika o''qituvchilari attestatsiyasi',
        'Mahalliy test kursi', 0, true, 1, 120)
-- schema.sql already inserts this course id (without slug / is_published).
on conflict (id) do update set slug = excluded.slug, is_published = excluded.is_published,
  price = excluded.price, order_index = excluded.order_index, exam_duration_minutes = excluded.exam_duration_minutes;

insert into public.course_translations (course_id, locale, title, description)
values ('0a7e57a7-0000-4000-8000-000000000001', 'uz', 'Informatika o''qituvchilari attestatsiyasi', 'Mahalliy test kursi');

insert into public.modules (id, course_id, order_index) values
  ('0a7e0d00-0000-4000-8000-000000000001', '0a7e57a7-0000-4000-8000-000000000001', 1),
  ('0a7e0d00-0000-4000-8000-000000000002', '0a7e57a7-0000-4000-8000-000000000001', 2);
insert into public.module_translations (module_id, locale, title) values
  ('0a7e0d00-0000-4000-8000-000000000001', 'uz', '1. Axborot savodxonligi'),
  ('0a7e0d00-0000-4000-8000-000000000002', 'uz', '2. Kompyuter tizimlari');

insert into public.lessons (id, module_id, order_index, content) values
  ('0a7e1e00-0000-4000-8000-000000000001', '0a7e0d00-0000-4000-8000-000000000001', 1, 'Axborot tushunchasi'),
  ('0a7e1e00-0000-4000-8000-000000000002', '0a7e0d00-0000-4000-8000-000000000001', 2, 'Axborot birliklari'),
  ('0a7e1e00-0000-4000-8000-000000000003', '0a7e0d00-0000-4000-8000-000000000002', 1, 'Kompyuter qurilmalari');
insert into public.lesson_translations (lesson_id, locale, title) values
  ('0a7e1e00-0000-4000-8000-000000000001', 'uz', 'Axborot tushunchasi'),
  ('0a7e1e00-0000-4000-8000-000000000002', 'uz', 'Axborot birliklari'),
  ('0a7e1e00-0000-4000-8000-000000000003', 'uz', 'Kompyuter qurilmalari');

-- Two steps per lesson: text + summary.
insert into public.lesson_steps (id, lesson_id, step_type, order_index)
select ('0a7e5e00-0000-4000-8000-0000000000' || l.n || s.n)::uuid, l.id, s.t, s.n::int
from (values ('0a7e1e00-0000-4000-8000-000000000001'::uuid, '1'), ('0a7e1e00-0000-4000-8000-000000000002'::uuid, '2'),
             ('0a7e1e00-0000-4000-8000-000000000003'::uuid, '3')) as l(id, n),
     (values ('1', 'text'), ('2', 'summary')) as s(n, t);
insert into public.lesson_step_translations (step_id, locale, title, content)
select id, 'uz', case step_type when 'text' then 'Asosiy matn' else 'Xulosa' end,
       case step_type when 'text' then 'Bu mahalliy sinov uchun dars matni.' else 'Darsning qisqa xulosasi.' end
from public.lesson_steps;

-- 25 published questions for topic test t1 (domain axborot_savodxonlik).
insert into public.question_bank (id, domain, question_type, difficulty, course_id, status, is_legacy)
select ('0a7eb000-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'axborot_savodxonlik', 'multiple_choice',
       'medium', '0a7e57a7-0000-4000-8000-000000000001', 'published', true
from generate_series(1, 25) g;
insert into public.question_bank_translations (question_id, locale, question_text, options)
select ('0a7eb000-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'uz',
       'Sinov savoli ' || g || ': toʻgʻri javobni tanlang', '["A variant", "B variant", "C variant", "D variant"]'::jsonb
from generate_series(1, 25) g;
-- Correct option rotates 0..3 so the score is not trivially 100 %.
insert into public.question_keys (question_id, key)
select ('0a7eb000-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid,
       jsonb_build_object('type', 'single', 'correct_index', g % 4, 'correct_text', chr(65 + g % 4) || ' variant')
from generate_series(1, 25) g;

-- 40 more published questions (pedagogika) so 20- and 50-question formats can be checked.
insert into public.question_bank (id, domain, question_type, difficulty, course_id, status, is_legacy)
select ('0a7eb100-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'pedagogika', 'multiple_choice',
       'medium', '0a7e57a7-0000-4000-8000-000000000001', 'published', true
from generate_series(1, 40) g;
insert into public.question_bank_translations (question_id, locale, question_text, options)
select ('0a7eb100-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid, 'uz',
       'Pedagogika savoli ' || g, '["A variant", "B variant", "C variant", "D variant"]'::jsonb
from generate_series(1, 40) g;
insert into public.question_keys (question_id, key)
select ('0a7eb100-0000-4000-8000-0000000000' || lpad(g::text, 2, '0'))::uuid,
       jsonb_build_object('type', 'single', 'correct_index', 0, 'correct_text', 'A variant')
from generate_series(1, 40) g;
