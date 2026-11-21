/**
 * Reads which topic tests (ids "t1".."t8") and mock exams were finished on
 * this device. attestatsiyaService writes an attempt→exam map and a graded
 * `result_<attemptId>` entry only after server grading, so an exam counts as
 * completed when both exist. Keys mirror attestatsiyaService.
 */
import { supabase } from './supabase';

const ATTEMPT_MAP_KEY = 'nur_exam_attempt_map';
const RESULT_PREFIX = 'result_';

export interface CompletedExams {
  topicTestIds: string[];
  mockExamIds: string[];
}

type StorageReader = Pick<Storage, 'getItem'>;

function parseAttemptMap(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string'
      )
    );
  } catch {
    return {};
  }
}

export function readCompletedExams(storage: StorageReader): CompletedExams {
  const map = parseAttemptMap(storage.getItem(ATTEMPT_MAP_KEY));
  const finished = Object.entries(map)
    .filter(([attemptId]) => storage.getItem(RESULT_PREFIX + attemptId) !== null)
    .map(([, examId]) => examId);
  const unique = Array.from(new Set(finished));
  return {
    topicTestIds: unique.filter((id) => id.startsWith('t')),
    mockExamIds: unique.filter((id) => !id.startsWith('t')),
  };
}

export function getCompletedExams(): CompletedExams {
  try {
    return readCompletedExams(window.localStorage);
  } catch {
    return { topicTestIds: [], mockExamIds: [] };
  }
}

/** Exam ids ("t1", "e2", …) from server rows; null / empty ids are ignored. */
export function splitExamIds(examIds: readonly (string | null | undefined)[]): CompletedExams {
  const unique = Array.from(new Set(examIds.filter((id): id is string => typeof id === 'string' && id.length > 0)));
  return {
    topicTestIds: unique.filter((id) => id.startsWith('t')),
    mockExamIds: unique.filter((id) => !id.startsWith('t')),
  };
}

/** Union of this device's completions and the server's, without duplicates. */
export function mergeCompletedExams(a: CompletedExams, b: CompletedExams): CompletedExams {
  return {
    topicTestIds: Array.from(new Set([...a.topicTestIds, ...b.topicTestIds])),
    mockExamIds: Array.from(new Set([...a.mockExamIds, ...b.mockExamIds])),
  };
}

/**
 * Graded attempts stored on the server, so results survive sign-out and a new
 * device. check-answer sets total_score on grading; attempts auto-closed as
 * expired get finished_at without a score and are not counted.
 */
export async function fetchServerCompletedExams(userId: string, courseId: string): Promise<CompletedExams> {
  const { data, error } = await supabase
    .from('exam_attempts')
    .select('exam_id_text')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .not('finished_at', 'is', null)
    .not('total_score', 'is', null);
  if (error) throw new Error(`exam history failed: ${error.message}`);
  return splitExamIds(((data ?? []) as { exam_id_text: string | null }[]).map((r) => r.exam_id_text));
}
