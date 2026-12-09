import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const read = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));

type Opt = { code: string; text: string };
type Q = {
  id: string; pool: string; lesson_id: string | null; image: string | null;
  stem: string; options: Opt[]; [k: string]: unknown;
};

const questions: Q[] = read('src/data/geografiya/sanitizedQuestions.json');
const course = read('src/data/geografiya/stagingCourseData.json');

test('public question file carries no answer data', () => {
  const forbidden = ['answer', 'correct', 'correct_option', 'explanation', 'wrong_expl', 'key'];
  for (const q of questions) {
    for (const f of forbidden) assert.ok(!(f in q), `${q.id} leaks "${f}"`);
  }
});

test('every question has four distinct options A–D and a unique id', () => {
  const ids = new Set<string>();
  for (const q of questions) {
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`);
    ids.add(q.id);
    assert.deepEqual(q.options.map((o) => o.code), ['A', 'B', 'C', 'D'], q.id);
    assert.equal(new Set(q.options.map((o) => o.text.trim())).size, 4, `${q.id} has repeated options`);
  }
});

test('mock pools and per-lesson practice have the planned sizes', () => {
  const count = (pool: string) => questions.filter((q) => q.pool.startsWith(pool)).length;
  assert.equal(count('Real mock'), 150);
  assert.equal(count('Oddiy mock'), 88);
  const perLesson = new Map<string, number>();
  for (const q of questions.filter((x) => x.pool === 'Mashq')) {
    perLesson.set(q.lesson_id!, (perLesson.get(q.lesson_id!) ?? 0) + 1);
  }
  assert.equal(perLesson.size, 34);
  for (const [lesson, n] of perLesson) assert.equal(n, 12, `${lesson} must have 12 practice questions`);
});

test('every referenced figure exists in the course assets and on disk', () => {
  const assets = new Set<string>((course.assets as { asset_id: string }[]).map((a) => a.asset_id));
  for (const q of questions) {
    if (!q.image) continue;
    assert.ok(existsSync(resolve(root, 'public', q.image.replace(/^\//, ''))), `${q.id}: ${q.image} missing`);
    if (q.image_id) assert.ok(assets.has(q.image_id as string), `${q.id}: unknown figure ${q.image_id}`);
  }
});

test('every practice question points to an existing lesson', () => {
  const lessons = new Set<string>((course.lessons as { id: string }[]).map((l) => l.id));
  for (const q of questions.filter((x) => x.pool === 'Mashq')) {
    assert.ok(lessons.has(q.lesson_id!), `${q.id} -> ${q.lesson_id}`);
  }
});
