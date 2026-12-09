-- Migration: 20261121180000_lesson_practice_attempts.sql
-- Purpose: lesson practice (Mashq) is graded server-side through the same
-- exam_attempts + check-answer path as topic tests, so each grading is bound to
-- one attempt row and a retried request after a network failure returns the
-- saved result instead of creating a second attempt.
--
-- Practice attempts are identified by exam_id_text 'lesson:[<package>:]<lesson id>', e.g.
-- 'lesson:C:M6-D5' (Geografiya package C; the package letter keeps A and C lessons with the
-- same id apart) or the earlier pilot id 'lesson:M6-D5', and hold 1..20 questions.
-- Every other rule of 20261121120000 is unchanged: topic tests 't<digits>' 1..20,
-- everything else 20 or 50; owner forced, no duplicates, only published
-- questions of the attempt's course, score fields reset on insert.
--
-- Status: applied to the LOCAL stand only (pilot). Not applied to the cloud project.

BEGIN;

CREATE OR REPLACE FUNCTION public.trg_validate_exam_attempt_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_len INT;
  v_distinct_q INT;
  v_valid_q INT;
  v_is_short BOOLEAN;
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.user_id := auth.uid();
  END IF;

  NEW.total_score := NULL;
  NEW.finished_at := NULL;
  NEW.domain_scores := NULL;
  NEW.answers_review := NULL;
  NEW.started_at := COALESCE(NEW.started_at, now());

  v_len := COALESCE(cardinality(NEW.question_ids), 0);
  v_is_short := NEW.mock_exam_id IS NULL
    AND COALESCE(NEW.exam_id_text, '') ~ '^(t[0-9]+|lesson:([A-Z]:)?M[0-9]+-D[0-9]+)$';

  IF v_is_short THEN
    IF v_len < 1 OR v_len > 20 THEN
      RAISE EXCEPTION 'Topic test or lesson practice attempt must have 1 to 20 questions, got %', v_len;
    END IF;
  ELSIF v_len NOT IN (20, 50) THEN
    RAISE EXCEPTION 'Exam attempt question count must be 20 or 50 (mock exam), got %', v_len;
  END IF;

  SELECT count(DISTINCT q) INTO v_distinct_q
  FROM unnest(NEW.question_ids) q;

  IF v_distinct_q <> v_len THEN
    RAISE EXCEPTION 'Exam attempt contains duplicate question IDs';
  END IF;

  SELECT count(*) INTO v_valid_q
  FROM public.question_bank
  WHERE id = ANY(NEW.question_ids)
    AND (course_id = NEW.course_id OR course_id IS NULL)
    AND (status = 'published' OR is_legacy = true);

  IF v_valid_q <> v_len THEN
    RAISE EXCEPTION 'All exam questions must be published questions belonging to course %, found % valid of %',
      NEW.course_id, v_valid_q, v_len;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
