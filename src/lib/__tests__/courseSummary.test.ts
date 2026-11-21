import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Module, Lesson } from '../../data/attestatsiyaMocks';
import { summarizeModules, moduleDisplayTitle, startOfWeek } from '../courseSummary';

function lesson(id: string, status: Lesson['status']): Lesson {
  return { id, moduleId: 'm', title: `Dars ${id}`, content: '', status } as Lesson;
}
function mod(id: string, status: Module['status'], lessons: Lesson[]): Module {
  return { id, title: `1. Modul ${id}`, description: '', status, lessons };
}

test('counts every lesson in the DB structure (19 lessons across 8 modules)', () => {
  const sizes = [2, 2, 2, 3, 2, 4, 3, 1];
  const modules = sizes.map((n, i) =>
    mod(`m${i + 1}`, i === 0 ? 'current' : 'locked', Array.from({ length: n }, (_, j) => lesson(`${i}-${j}`, i === 0 && j === 0 ? 'current' : 'locked')))
  );
  const s = summarizeModules(modules);
  assert.equal(s.totalLessons, 19);
  assert.equal(s.moduleCount, 8);
  assert.equal(s.completedLessons, 0);
  assert.equal(s.percent, 0);
  assert.equal(s.nextLesson?.lesson.id, '0-0');
  assert.equal(s.nextLesson?.moduleNumber, 1);
  assert.equal(s.isFinished, false);
});

test('next lesson is the current lesson after completed ones', () => {
  const modules = [
    mod('m1', 'completed', [lesson('a', 'completed'), lesson('b', 'completed')]),
    mod('m2', 'current', [lesson('c', 'completed'), lesson('d', 'current'), lesson('e', 'locked')]),
  ];
  const s = summarizeModules(modules);
  assert.equal(s.completedLessons, 3);
  assert.equal(s.percent, 60);
  assert.equal(s.nextLesson?.lesson.id, 'd');
  assert.equal(s.nextLesson?.moduleNumber, 2);
  assert.equal(s.completedModules, 1);
});

test('finished course has no next lesson', () => {
  const s = summarizeModules([mod('m1', 'completed', [lesson('a', 'completed')])]);
  assert.equal(s.isFinished, true);
  assert.equal(s.nextLesson, null);
  assert.equal(s.percent, 100);
});

test('empty course reports zeros, not NaN', () => {
  const s = summarizeModules([]);
  assert.deepEqual([s.totalLessons, s.percent, s.isFinished, s.nextLesson], [0, 0, false, null]);
});

test('moduleDisplayTitle strips the order prefix only', () => {
  assert.equal(moduleDisplayTitle("2. Pedagogika: ta'lim metodlari"), "Pedagogika: ta'lim metodlari");
  assert.equal(moduleDisplayTitle('Veb va dasturlash'), 'Veb va dasturlash');
});

test('startOfWeek returns Monday 00:00 for any weekday, including Sunday', () => {
  const sunday = new Date(2026, 10, 22, 15, 30); // Sun 22 Nov 2026
  const monday = startOfWeek(sunday);
  assert.equal(monday.getDay(), 1);
  assert.equal(monday.getDate(), 16);
  assert.equal(monday.getHours(), 0);
  assert.equal(startOfWeek(new Date(2026, 10, 16, 9)).getDate(), 16);
});
