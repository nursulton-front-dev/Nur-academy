/**
 * Reads which topic tests (ids "t1".."t8") and mock exams were finished on
 * this device. attestatsiyaService writes an attempt→exam map and a graded
 * `result_<attemptId>` entry only after server grading, so an exam counts as
 * completed when both exist. Keys mirror attestatsiyaService.
 */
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
