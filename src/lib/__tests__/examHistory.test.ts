import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCompletedExams } from '../examHistory';

function storage(entries: Record<string, string>) {
  return { getItem: (k: string) => (k in entries ? entries[k] : null) };
}

test('counts only attempts that have a graded result', () => {
  const s = storage({
    nur_exam_attempt_map: JSON.stringify({ a1: 't1', a2: 't2', a3: 'e1', a4: 't1' }),
    result_a1: '{}',
    result_a3: '{}',
    result_a4: '{}',
  });
  assert.deepEqual(readCompletedExams(s), { topicTestIds: ['t1'], mockExamIds: ['e1'] });
});

test('missing or corrupt storage yields no completions', () => {
  assert.deepEqual(readCompletedExams(storage({})), { topicTestIds: [], mockExamIds: [] });
  assert.deepEqual(readCompletedExams(storage({ nur_exam_attempt_map: '{oops' })), { topicTestIds: [], mockExamIds: [] });
  assert.deepEqual(readCompletedExams(storage({ nur_exam_attempt_map: '[1,2]' })), { topicTestIds: [], mockExamIds: [] });
});
