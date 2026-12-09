import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PracticeDraft,
  PracticeTransport,
  PracticeUnavailableError,
  newDraft,
  resultFromReview,
  splitExplanation,
  submitPractice,
} from '../geografiyaPractice';
import { listUnsentDrafts } from '../practiceDrafts';
import m6 from '../../data/geografiya/c/M6.json';

const lesson = m6.lessons.find((l) => l.lessonKey === 'C-M6-D5')!;
const questions = lesson.questions;
const target = { examIdText: lesson.examIdText, questionIds: questions.map((q) => q.id) };
const allAnswered = (code = 'B') => Object.fromEntries(questions.map((q) => [q.id, code]));
const review = (correctIdx: number[]) =>
  questions.map((q, i) => ({
    question_id: q.id,
    user_answer: 1,
    correct_answer: correctIdx.includes(i) ? 1 : 0,
    is_correct: correctIdx.includes(i),
    explanation: 'Izoh.\nA: a xato\nC: c xato',
  }));

// Fake server boundary: nothing in these tests reaches a network.
type InvokeResult = { data: unknown; error: unknown };
let inserts: string[] = [];
let insertError: { code?: string; message: string } | null = null;
let invokeQueue: Array<() => InvokeResult> = [];
let invokedAttemptIds: string[] = [];

const fake: PracticeTransport = {
  insertAttempt: async (row) => {
    inserts.push(String(row.id));
    return { error: insertError };
  },
  invokeCheck: async (body) => {
    invokedAttemptIds.push(String(body.exam_attempt_id));
    const next = invokeQueue.shift();
    if (!next) throw new Error('unexpected invoke');
    return next();
  },
};

beforeEach(() => {
  inserts = [];
  insertError = null;
  invokeQueue = [];
  invokedAttemptIds = [];
});

const networkFailure = (): InvokeResult => ({ data: null, error: { name: 'FunctionsFetchError', message: 'Failed to send a request' } });
const graded = (correctIdx: number[]) => (): InvokeResult => ({
  data: { answers_review: review(correctIdx), total_score: 60, finished_at: '2026-11-21T10:00:00Z' },
  error: null,
});

test('learner data (course.json, M6.json) carries no answer keys or explanations', () => {
  assert.equal(questions.length, 15);
  for (const file of ['course.json', 'M6.json']) {
    const raw = readFileSync(new URL(`../../data/geografiya/c/${file}`, import.meta.url), 'utf8');
    for (const banned of ['"key"', 'key_index', 'correct_index', '"rationale"', '"wrong"', '"To‘g‘ri javob"', 'Xato javoblar izohi']) {
      assert.equal(raw.includes(banned), false, `${file}: found ${banned}`);
    }
  }
});

test('unsent drafts are listed by lesson; empty or unreadable drafts are ignored', () => {
  const entries: Record<string, string> = {
    'nur_geo_practice_u1_C-M6-D4': JSON.stringify({ attemptId: 'a', answers: { q: 'A' } }),
    'nur_geo_practice_u1_C-M6-D1': JSON.stringify({ attemptId: 'b', answers: {} }),
    'nur_geo_practice_u1_C-M6-D2': '{broken',
    'nur_other': 'x',
  };
  const keys = Object.keys(entries);
  const storage = { length: keys.length, key: (i: number) => keys[i] ?? null, getItem: (k: string) => entries[k] ?? null };
  assert.deepEqual(listUnsentDrafts(storage), ['C-M6-D4']);
});

test('the attempt carries the lesson exam id and exactly its question set', async () => {
  const rows: Record<string, unknown>[] = [];
  const t2: PracticeTransport = {
    insertAttempt: async (row) => { rows.push(row); return { error: null }; },
    invokeCheck: async () => ({ data: { answers_review: [], total_score: 0, finished_at: 'x' }, error: null }),
  };
  await submitPractice('u1', target, newDraft(allAnswered()), () => {}, t2);
  assert.equal(rows[0].exam_id_text, 'lesson:C:M6-D5');
  assert.deepEqual(rows[0].question_ids, target.questionIds);
});

test('result is computed from the server review, pass at 70%', () => {
  const r = resultFromReview('a1', '2026-11-21T10:00:00Z', review([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
  assert.equal(r.correct, 11);
  assert.equal(r.total, 15);
  assert.equal(r.percent, 73);
  assert.equal(r.passed, true);
  assert.equal(resultFromReview('a2', 'x', review([0, 1, 2])).passed, false);
});

test('explanation splits into rationale and per-option notes', () => {
  const { rationale, byOption } = splitExplanation('To‘g‘ri sabab.\nA: birinchi\nD: to‘rtinchi');
  assert.equal(rationale, 'To‘g‘ri sabab.');
  assert.deepEqual(byOption, { A: 'birinchi', D: 'to‘rtinchi' });
});

test('network failure keeps the draft, marks it pending, and is not a wrong answer', async () => {
  invokeQueue.push(networkFailure);
  const saved: PracticeDraft[] = [];
  const draft = newDraft(allAnswered());
  await assert.rejects(submitPractice('u1', target, draft, (d) => saved.push(d), fake), PracticeUnavailableError);
  assert.equal(inserts.length, 1);
  assert.equal(saved.at(-1)?.attemptCreated, true);
  assert.equal(saved.at(-1)?.attemptId, draft.attemptId);
  assert.deepEqual(saved.at(-1)?.answers, draft.answers);
});

test('retry reuses the same attempt: no second insert, the saved grading is returned', async () => {
  const pending = { ...newDraft(allAnswered()), attemptCreated: true };
  invokeQueue.push(() => ({
    data: { already_completed: true, answers_review: review([0, 1]), total_score: 13, finished_at: '2026-11-21T10:05:00Z' },
    error: null,
  }));
  const r = await submitPractice('u1', target, pending, () => {}, fake);
  assert.equal(inserts.length, 0);
  assert.deepEqual(invokedAttemptIds, [pending.attemptId]);
  assert.equal(r.attemptId, pending.attemptId);
  assert.equal(r.correct, 2);
});

test('an insert that already happened (23505) is not an error', async () => {
  insertError = { code: '23505', message: 'duplicate key' };
  invokeQueue.push(graded([0]));
  const r = await submitPractice('u1', target, newDraft(allAnswered()), () => {}, fake);
  assert.equal(r.correct, 1);
});

test('attempt auto-closed without grading gets a fresh attempt with the same answers', async () => {
  const pending = { ...newDraft(allAnswered('C')), attemptCreated: true };
  invokeQueue.push(() => ({ data: { already_completed: true, total_score: null, answers_review: null }, error: null }));
  invokeQueue.push(graded([0, 1, 2]));
  const saved: PracticeDraft[] = [];
  const r = await submitPractice('u1', target, pending, (d) => saved.push(d), fake);
  assert.equal(inserts.length, 1);
  assert.notEqual(r.attemptId, pending.attemptId);
  assert.deepEqual(saved.at(-1)?.answers, pending.answers);
});

test('a 5xx from check-answer is retryable, a 4xx is not', async () => {
  invokeQueue.push(() => ({ data: null, error: { message: 'x', context: new Response('', { status: 503 }) } }));
  await assert.rejects(submitPractice('u1', target, newDraft(allAnswered()), () => {}, fake), PracticeUnavailableError);
  invokeQueue.push(() => ({ data: null, error: { message: 'x', context: new Response('', { status: 400 }) } }));
  await assert.rejects(
    submitPractice('u1', target, newDraft(allAnswered()), () => {}, fake),
    (err: unknown) => err instanceof Error && !(err instanceof PracticeUnavailableError)
  );
});

test('unanswered questions are not sent', async () => {
  await assert.rejects(submitPractice('u1', target, newDraft({}), () => {}, fake), /Barcha savollarga/);
  assert.equal(inserts.length, 0);
});
