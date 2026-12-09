import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examExitNotes, lessonExitNotes } from '../exitNotes';

const texts = (n: { text: string }[]) => n.map((x) => x.text).join(' ');

test('lesson: always says what is kept and that there is no timer', () => {
  for (const s of ['idle', 'unsaved', 'saving', 'saved', 'error', 'guest'] as const) {
    const t = texts(lessonExitNotes(s));
    assert.match(t, /Bajarilgan qadamlar saqlanadi/);
    assert.match(t, /taymer yoʻq/);
  }
});

test('lesson: unsaved answer is called out, nothing entered → only the base fact', () => {
  assert.match(texts(lessonExitNotes('unsaved')), /Joriy javobingiz hali saqlanmagan/);
  assert.equal(lessonExitNotes('idle').length, 1);
});

test('lesson: "saved" wording only for a confirmed write', () => {
  assert.match(texts(lessonExitNotes('saved')), /Natijangiz saqlandi\./);
  for (const s of ['unsaved', 'saving', 'error', 'guest', 'idle'] as const) {
    assert.doesNotMatch(texts(lessonExitNotes(s)), /Natijangiz saqlandi/);
  }
  assert.match(texts(lessonExitNotes('error')), /saqlab boʻlmadi/);
});

test('exam: states the answer count, that nothing is graded, and that the timer stops', () => {
  const t = texts(examExitNotes(7, 15));
  assert.match(t, /7 ta javobingiz \(15 tadan\) baholanmaydi va saqlanmaydi/);
  assert.match(t, /Taymer toʻxtaydi/);
  assert.match(t, /boshidan boshlanadi/);
  assert.match(texts(examExitNotes(0, 15)), /Hali javob belgilamagansiz/);
});
