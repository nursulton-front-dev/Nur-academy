import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exitDialogMessage } from '../lessonSaveState';

test('exit dialog: nothing entered → the question alone, no extra text', () => {
  assert.equal(exitDialogMessage('idle'), null);
});

test('exit dialog: each save state maps to its own message', () => {
  assert.equal(exitDialogMessage('unsaved'), 'Joriy javobingiz hali saqlanmagan.');
  assert.equal(exitDialogMessage('saved'), 'Natijangiz saqlandi.');
  assert.match(exitDialogMessage('saving') ?? '', /saqlanmoqda/);
  assert.match(exitDialogMessage('error') ?? '', /saqlab boʻlmadi/);
  assert.match(exitDialogMessage('guest') ?? '', /tizimga kirmagansiz/);
});

test('exit dialog: "saved" text is never used for a pending or failed write', () => {
  for (const s of ['unsaved', 'saving', 'error', 'guest'] as const) {
    assert.notEqual(exitDialogMessage(s), 'Natijangiz saqlandi.');
  }
});
