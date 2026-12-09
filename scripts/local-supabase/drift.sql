-- LOCAL ONLY. Columns/tables the application code reads or writes that no SQL file
-- in this repository creates. The live database evidently got them through the
-- dashboard SQL editor. Definitions are inferred from code and are NOT verified
-- against the live schema; filled in empirically from local PostgREST errors.

-- courses: catalog columns read by fetchPublishedCourses / fetchCourseBySlug
--   (select 'id, slug, title, description, cover_url, price, is_published', order by order_index).
--   Evidence: seed failed with 42703 "column slug of relation courses does not exist".
alter table public.courses add column if not exists slug text unique;
alter table public.courses add column if not exists price integer not null default 0;
alter table public.courses add column if not exists is_published boolean not null default false;
alter table public.courses add column if not exists order_index integer not null default 0;

-- enrollments.tier: enrollmentService.enroll(userId, courseId, 'free') and listMyCourses select it.
alter table public.enrollments add column if not exists tier text not null default 'free';

-- progress.step_id: lessonStepsService.markStepComplete upserts it.
alter table public.progress add column if not exists step_id uuid;
