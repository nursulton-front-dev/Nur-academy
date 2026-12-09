import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCompletedExams, splitExamIds, mergeCompletedExams } from '../examHistory';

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

test('server rows: topic tests vs mock exams, null ids dropped, no duplicates', () => {
  assert.deepEqual(splitExamIds(['t1', 'e1', null, 't1', '', undefined, 't3']), { topicTestIds: ['t1', 't3'], mockExamIds: ['e1'] });
});

test('a new session (empty device) still shows server-saved results; device + server merge without duplicates', () => {
  const empty = readCompletedExams(storage({}));
  const server = splitExamIds(['t1']);
  assert.deepEqual(mergeCompletedExams(empty, server), { topicTestIds: ['t1'], mockExamIds: [] });
  const local = { topicTestIds: ['t1', 't2'], mockExamIds: [] };
  assert.deepEqual(mergeCompletedExams(local, splitExamIds(['t2', 't4', 'e1'])), { topicTestIds: ['t1', 't2', 't4'], mockExamIds: ['e1'] });
});
