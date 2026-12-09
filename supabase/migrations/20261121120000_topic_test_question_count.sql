-- Migration: 20261121120000_topic_test_question_count.sql
-- Purpose: the exam-attempt insert guard (20261116130000) accepted only 20 or 50
-- questions, but topic tests t1..t8 draw 15 or 20 questions (attestatsiyaMocks
-- questionsCount) and may draw fewer when a domain has fewer published questions.
-- Every 15-question topic test was rejected with
--   P0001 "Exam attempt question count must be 20 (topic test) or 50 (mock exam), got 15",
-- so no attempt row existed and check-answer answered "Exam attempt not found".
--
-- Rule now depends on the test type:
--   * topic test  (exam_id_text 't' + digits): 1..20 questions
--   * everything else (mock exams, other formats): 20 or 50, unchanged
-- All other checks (owner, no duplicates, published questions of the attempt's
-- course, reset of score fields) are unchanged.

BEGIN;

CREATE OR REPLACE FUNCTION public.trg_validate_exam_attempt_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_len INT;
  v_distinct_q INT;
  v_valid_q INT;
  v_is_topic BOOLEAN;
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
  v_is_topic := NEW.mock_exam_id IS NULL AND COALESCE(NEW.exam_id_text, '') ~ '^t[0-9]+$';

  IF v_is_topic THEN
    IF v_len < 1 OR v_len > 20 THEN
      RAISE EXCEPTION 'Topic test attempt must have 1 to 20 questions, got %', v_len;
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
