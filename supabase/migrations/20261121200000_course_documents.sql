-- Migration: 20261121200000_course_documents.sql
-- Status: applied to the LOCAL stand only. NOT applied to the cloud project.
--
-- Closed course content delivered after sign-in instead of shipping inside the public JS bundle.
-- One row = one learner document of a course (e.g. Geografiya package C 'course' and 'M6').
-- Documents contain lesson text, figures, materials and practice stems/options — never answer
-- keys or teacher files (keys stay in question_keys, readable by no client role).
-- Readable by signed-in users only and only while the course is visible (published, opened for
-- preview on a local/staging stand, or admin) — the same rule as lessons (course_visible()).

BEGIN;

CREATE TABLE IF NOT EXISTS public.course_documents (
  course_id  uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  doc_key    text NOT NULL CHECK (doc_key ~ '^[A-Za-z0-9_-]{1,40}$'),
  body       jsonb NOT NULL,
  sha256     text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (course_id, doc_key)
);

ALTER TABLE public.course_documents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.course_documents FROM anon, authenticated;
GRANT SELECT ON public.course_documents TO authenticated;

DROP POLICY IF EXISTS "Read documents of visible courses" ON public.course_documents;
CREATE POLICY "Read documents of visible courses" ON public.course_documents
  FOR SELECT TO authenticated USING (public.course_visible(course_id));

COMMIT;
