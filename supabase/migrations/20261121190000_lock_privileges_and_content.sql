-- Migration: 20261121190000_lock_privileges_and_content.sql
-- Status: applied to the LOCAL stand only. NOT applied to the cloud project.
--
-- Why (verified on the local stand with a synthetic learner, 2026-11-21):
--   * "Allow users to update their own profile" had no column limit: a learner could PATCH
--     profiles.is_admin = true and subscription_tier = 'pro' (HTTP 200) and then read every
--     profile, attempt and note through the is_admin() policies.
--   * enrollments: a learner could insert/update their own tier.
--   * Course content (lessons, steps, translations, question texts, explanations) was readable
--     by anon, and lessons/questions of unpublished courses by anyone.
--   * Free limits (1 diagnostic, 2 mock exams, first 2 modules) lived only in localStorage.
--
-- Rules after this migration:
--   * profiles: learners may change only full_name, avatar_url, xp, level, streak_days,
--     last_active_date. Tier and admin flag change only through admin_set_subscription_tier().
--   * enrollments: learners create their own row (tier always 'free') for a visible course and
--     may change goal_score, diagnostic_completed, onboarding_completed.
--   * Content is readable by signed-in users only, and only for courses that are published,
--     open for preview (courses.preview_open, set on local/staging stands only) or for admins.
--   * Lesson steps beyond module 2 need Pro (or admin): lesson_access() tells the UI why.
--   * Free: 1 diagnostic and 2 mock-exam attempts per course, enforced on insert under an
--     advisory lock, so a double click cannot create two attempts past the limit.

BEGIN;

-- ── 1. profiles: column-level privileges ────────────────────────────────────────────────
REVOKE INSERT, UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url, xp, level, streak_days, last_active_date) ON public.profiles TO authenticated;
-- Profiles are created by the on_auth_user_created trigger (SECURITY DEFINER); no client insert.

-- ── 2. enrollments: no self-service tier ────────────────────────────────────────────────
REVOKE INSERT, UPDATE ON public.enrollments FROM anon, authenticated;
GRANT INSERT (user_id, course_id, goal_score, diagnostic_completed, onboarding_completed) ON public.enrollments TO authenticated;
GRANT UPDATE (goal_score, diagnostic_completed, onboarding_completed) ON public.enrollments TO authenticated;

-- ── 3. tier helpers and the admin-only tier change ──────────────────────────────────────
CREATE OR REPLACE FUNCTION public.current_tier()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT subscription_tier FROM public.profiles WHERE id = auth.uid()), 'free');
$$;

CREATE OR REPLACE FUNCTION public.admin_set_subscription_tier(p_user uuid, p_tier text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change a subscription tier' USING ERRCODE = '42501';
  END IF;
  IF p_tier NOT IN ('free', 'pro') THEN
    RAISE EXCEPTION 'Unknown tier %', p_tier USING ERRCODE = '22023';
  END IF;
  UPDATE public.profiles SET subscription_tier = p_tier WHERE id = p_user;
  UPDATE public.enrollments SET tier = p_tier WHERE user_id = p_user;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_set_subscription_tier(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_subscription_tier(uuid, text) TO authenticated;

-- ── 4. course visibility ────────────────────────────────────────────────────────────────
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS preview_open boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.course_visible(p_course uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.is_admin()
    OR EXISTS (SELECT 1 FROM public.courses c WHERE c.id = p_course AND (c.is_published OR c.preview_open))
  );
$$;

CREATE OR REPLACE FUNCTION public.lesson_course(p_lesson uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.course_id FROM public.lessons l JOIN public.modules m ON m.id = l.module_id WHERE l.id = p_lesson;
$$;

-- Steps of modules 1–2 are open on Free; later modules need Pro (admins always).
CREATE OR REPLACE FUNCTION public.lesson_unlocked(p_lesson uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.course_visible(public.lesson_course(p_lesson)) AND (
    public.is_admin() OR public.current_tier() = 'pro'
    OR COALESCE((SELECT m.order_index FROM public.lessons l JOIN public.modules m ON m.id = l.module_id WHERE l.id = p_lesson), 999) <= 2
  );
$$;

-- Lets the lesson page tell "locked by tier" from "no such lesson" without exposing content.
CREATE OR REPLACE FUNCTION public.lesson_access(p_lesson uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN 'signed_out'
    WHEN public.lesson_course(p_lesson) IS NULL THEN 'not_found'
    WHEN NOT public.course_visible(public.lesson_course(p_lesson)) THEN 'not_found'
    WHEN NOT public.lesson_unlocked(p_lesson) THEN 'locked_tier'
    ELSE 'ok'
  END;
$$;
REVOKE ALL ON FUNCTION public.lesson_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lesson_access(uuid) TO authenticated;

-- ── 5. content tables: signed-in readers of visible courses only ────────────────────────
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT schemaname, tablename, policyname FROM pg_policies
           WHERE schemaname = 'public' AND cmd = 'SELECT' AND tablename IN (
             'courses','course_translations','modules','module_translations','lessons','lesson_translations',
             'lesson_steps','lesson_step_translations','lesson_step_questions','question_bank',
             'question_bank_translations','question_translations','questions','quizzes','answers',
             'answer_translations','mock_exams','mock_exam_questions','ai_explanations')
           AND policyname NOT ILIKE 'Admin%'
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

REVOKE SELECT ON public.courses, public.course_translations, public.modules, public.module_translations,
  public.lessons, public.lesson_translations, public.lesson_steps, public.lesson_step_translations,
  public.lesson_step_questions, public.question_bank, public.question_bank_translations,
  public.question_translations, public.questions, public.quizzes, public.answers, public.answer_translations,
  public.mock_exams, public.mock_exam_questions, public.ai_explanations FROM anon;
-- Views defined without security_invoker bypass RLS; the app does not use them.
REVOKE ALL ON public.answers_public, public.question_bank_translations_public FROM anon, authenticated;

CREATE POLICY "Signed-in read courses" ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read course translations" ON public.course_translations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Read modules of visible courses" ON public.modules FOR SELECT TO authenticated USING (public.course_visible(course_id));
CREATE POLICY "Read module translations of visible courses" ON public.module_translations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.modules m WHERE m.id = module_id AND public.course_visible(m.course_id)));
CREATE POLICY "Read lessons of visible courses" ON public.lessons FOR SELECT TO authenticated
  USING (public.course_visible(public.lesson_course(id)));
CREATE POLICY "Read lesson translations of visible courses" ON public.lesson_translations FOR SELECT TO authenticated
  USING (public.course_visible(public.lesson_course(lesson_id)));
CREATE POLICY "Read unlocked lesson steps" ON public.lesson_steps FOR SELECT TO authenticated
  USING (public.lesson_unlocked(lesson_id));
CREATE POLICY "Read unlocked lesson step translations" ON public.lesson_step_translations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lesson_steps s WHERE s.id = step_id AND public.lesson_unlocked(s.lesson_id)));
CREATE POLICY "Read unlocked lesson step questions" ON public.lesson_step_questions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lesson_steps s WHERE s.id = step_id AND public.lesson_unlocked(s.lesson_id)));
CREATE POLICY "Read published questions of visible courses" ON public.question_bank FOR SELECT TO authenticated
  USING (public.is_admin() OR (status = 'published' AND (course_id IS NULL OR public.course_visible(course_id))));
CREATE POLICY "Read question texts of readable questions" ON public.question_bank_translations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.question_bank q WHERE q.id = question_id));
CREATE POLICY "Signed-in read question translations" ON public.question_translations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read questions" ON public.questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read quizzes" ON public.quizzes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read answer translations" ON public.answer_translations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read mock exams" ON public.mock_exams FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read mock exam questions" ON public.mock_exam_questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Signed-in read ai explanations" ON public.ai_explanations FOR SELECT TO authenticated USING (true);

-- Enrolling is possible only into a visible course.
DROP POLICY IF EXISTS "Users can register their own enrollments" ON public.enrollments;
CREATE POLICY "Users can register their own enrollments" ON public.enrollments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.course_visible(course_id));

-- ── 6. Free limits on the server ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.trg_enforce_exam_attempt_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_used int;
BEGIN
  -- Topic tests and lesson practice are unlimited; mock exams are limited on Free.
  IF NEW.mock_exam_id IS NULL AND COALESCE(NEW.exam_id_text, '') ~ '^(t[0-9]+|lesson:.+)$' THEN
    RETURN NEW;
  END IF;
  IF public.is_admin() OR public.current_tier() = 'pro' THEN
    RETURN NEW;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('mock:' || NEW.user_id || ':' || NEW.course_id));
  SELECT count(*) INTO v_used FROM public.exam_attempts a
  WHERE a.user_id = NEW.user_id AND a.course_id = NEW.course_id
    AND NOT (a.mock_exam_id IS NULL AND COALESCE(a.exam_id_text, '') ~ '^(t[0-9]+|lesson:.+)$');
  IF v_used >= 2 THEN
    RAISE EXCEPTION 'TIER_LIMIT: Free tarifda mock imtihonlar soni 2 ta' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_limit_exam_attempt_insert ON public.exam_attempts;
CREATE TRIGGER trg_limit_exam_attempt_insert BEFORE INSERT ON public.exam_attempts
  FOR EACH ROW EXECUTE FUNCTION public.trg_enforce_exam_attempt_limit();

CREATE OR REPLACE FUNCTION public.trg_enforce_diagnostic_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_used int;
BEGIN
  IF public.is_admin() OR public.current_tier() = 'pro' THEN
    RETURN NEW;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('diag:' || NEW.user_id || ':' || COALESCE(NEW.course_id::text, '')));
  SELECT count(*) INTO v_used FROM public.diagnostic_attempts a
  WHERE a.user_id = NEW.user_id AND a.course_id IS NOT DISTINCT FROM NEW.course_id;
  IF v_used >= 1 THEN
    RAISE EXCEPTION 'TIER_LIMIT: Free tarifda diagnostika 1 marta' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_limit_diag_attempt_insert ON public.diagnostic_attempts;
CREATE TRIGGER trg_limit_diag_attempt_insert BEFORE INSERT ON public.diagnostic_attempts
  FOR EACH ROW EXECUTE FUNCTION public.trg_enforce_diagnostic_limit();

COMMIT;
