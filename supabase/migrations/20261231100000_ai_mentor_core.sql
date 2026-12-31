-- Migration: 20261231100000_ai_mentor_core.sql
-- Status: NOT applied to the cloud project. Apply BEFORE deploying explain-mistake,
-- daily-recommendation and ask-mentor: without ai_reserve_call the functions call no model.
--
-- 1. ai_explanations: closed to the browser. It holds correct answers, yet every signed-in user
--    could read it, and an INSERT policy with CHECK (true) let clients write into the shared cache.
--    New columns tell which model and prompt wrote a row; older rows are kept but no longer served.
-- 2. ai_daily_recommendations: one plan per course, not one per user for all courses.
-- 3. ai_requests: journal and daily limits of model calls. Holds no question or answer texts.
-- 4. ai_feedback: a learner's "this is wrong" report, with the text they chose to send.

BEGIN;

-- ── 1. explanation cache ────────────────────────────────────────────────────────────────
ALTER TABLE public.ai_explanations ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE public.ai_explanations ADD COLUMN IF NOT EXISTS prompt_version text;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'ai_explanations' LOOP
    EXECUTE format('DROP POLICY %I ON public.ai_explanations', r.policyname);
  END LOOP;
END $$;
ALTER TABLE public.ai_explanations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_explanations FROM anon, authenticated;
GRANT ALL ON public.ai_explanations TO service_role;

-- ── 2. daily plan per course ────────────────────────────────────────────────────────────
ALTER TABLE public.ai_daily_recommendations
  ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE;
ALTER TABLE public.ai_daily_recommendations
  DROP CONSTRAINT IF EXISTS ai_daily_recommendations_user_id_rec_date_key;
CREATE UNIQUE INDEX IF NOT EXISTS ai_daily_rec_user_course_date
  ON public.ai_daily_recommendations (user_id, course_id, rec_date);

-- ── 3. journal and limits ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id      uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  task           text NOT NULL CHECK (task IN ('hint', 'explanation', 'daily_plan', 'ask')),
  question_id    uuid,
  lesson_id      text,
  status         text NOT NULL DEFAULT 'started'
                 CHECK (status IN ('started', 'answered', 'not_in_lesson', 'guard_rejected', 'model_failed')),
  detail         text,
  model          text,
  prompt_version text,
  input_tokens   integer NOT NULL DEFAULT 0,
  output_tokens  integer NOT NULL DEFAULT 0,
  latency_ms     integer,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_requests_user_day ON public.ai_requests (user_id, task, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_requests_created ON public.ai_requests (created_at DESC);

ALTER TABLE public.ai_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_requests FROM anon, authenticated;
GRANT SELECT ON public.ai_requests TO authenticated;
GRANT ALL ON public.ai_requests TO service_role;
DROP POLICY IF EXISTS "Admins read ai requests" ON public.ai_requests;
CREATE POLICY "Admins read ai requests" ON public.ai_requests FOR SELECT TO authenticated USING (public.is_admin());

-- Books one model call; no row when today's limit (Tashkent day) is used up.
-- Calls the model failed to answer do not count against the learner.
CREATE OR REPLACE FUNCTION public.ai_reserve_call(
  p_user uuid, p_task text, p_limit integer,
  p_course uuid DEFAULT NULL, p_question uuid DEFAULT NULL, p_lesson text DEFAULT NULL, p_prompt_version text DEFAULT NULL
) RETURNS TABLE (request_id uuid, remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'Asia/Tashkent') AT TIME ZONE 'Asia/Tashkent';
  v_used integer;
  v_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('ai:' || p_task || ':' || p_user));
  SELECT count(*) INTO v_used FROM public.ai_requests r
  WHERE r.user_id = p_user AND r.task = p_task AND r.created_at >= v_day_start AND r.status <> 'model_failed';
  IF v_used >= p_limit THEN
    RETURN;
  END IF;
  INSERT INTO public.ai_requests (user_id, task, course_id, question_id, lesson_id, prompt_version)
  VALUES (p_user, p_task, p_course, p_question, p_lesson, p_prompt_version)
  RETURNING id INTO v_id;
  RETURN QUERY SELECT v_id, p_limit - v_used - 1;
END;
$$;
REVOKE ALL ON FUNCTION public.ai_reserve_call(uuid, text, integer, uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_reserve_call(uuid, text, integer, uuid, uuid, text, text) TO service_role;

-- ── 4. reports from learners ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.ai_feedback (
  request_id  uuid PRIMARY KEY REFERENCES public.ai_requests(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  helpful     boolean NOT NULL,
  question    text CHECK (length(question) <= 500),
  answer      text CHECK (length(answer) <= 4000),
  resolved_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_feedback FROM anon, authenticated;
GRANT SELECT, UPDATE (resolved_at) ON public.ai_feedback TO authenticated;
GRANT ALL ON public.ai_feedback TO service_role;
DROP POLICY IF EXISTS "Admins read ai feedback" ON public.ai_feedback;
CREATE POLICY "Admins read ai feedback" ON public.ai_feedback FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "Admins resolve ai feedback" ON public.ai_feedback;
CREATE POLICY "Admins resolve ai feedback" ON public.ai_feedback FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- A learner may rate only their own request. Texts are stored only with a negative report.
CREATE OR REPLACE FUNCTION public.ai_send_feedback(p_request uuid, p_helpful boolean, p_question text DEFAULT NULL, p_answer text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.ai_requests r WHERE r.id = p_request AND r.user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Unknown request' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.ai_feedback (request_id, user_id, helpful, question, answer)
  VALUES (p_request, auth.uid(), p_helpful,
          CASE WHEN p_helpful THEN NULL ELSE left(p_question, 500) END,
          CASE WHEN p_helpful THEN NULL ELSE left(p_answer, 4000) END)
  ON CONFLICT (request_id) DO UPDATE
    SET helpful = EXCLUDED.helpful, question = EXCLUDED.question, answer = EXCLUDED.answer;
END;
$$;
REVOKE ALL ON FUNCTION public.ai_send_feedback(uuid, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ai_send_feedback(uuid, boolean, text, text) TO authenticated;

COMMIT;
