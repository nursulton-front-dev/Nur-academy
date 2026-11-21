import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeNext, authHref, returnPathFor } from '../authRedirect';

test('keeps internal course paths, including query strings', () => {
  assert.equal(safeNext('/kurs/attestatsiya/natija'), '/kurs/attestatsiya/natija');
  assert.equal(safeNext('/courses?q=geo'), '/courses?q=geo');
});

test('rejects external and protocol-relative targets', () => {
  for (const bad of ['https://evil.uz', '//evil.uz', '/\\evil.uz', 'javascript:alert(1)', '', null, undefined]) {
    assert.equal(safeNext(bad as string), '/dashboard');
  }
});

test('never returns to an auth screen (no login ↔ signup loops)', () => {
  assert.equal(safeNext('/login?next=/x'), '/dashboard');
  assert.equal(safeNext('/signup'), '/dashboard');
  assert.equal(safeNext('/reset-password#token'), '/dashboard');
});

test('authHref carries the return address and drops the default', () => {
  assert.equal(authHref('signup', '/kurs/attestatsiya/natija'), '/signup?next=%2Fkurs%2Fattestatsiya%2Fnatija');
  assert.equal(authHref('login', '/dashboard'), '/login');
  assert.equal(authHref('login', 'https://evil.uz'), '/login');
});

test('the landing page sends a plain sign-in to Mening kurslarim', () => {
  assert.equal(returnPathFor('/'), '/dashboard');
  assert.equal(returnPathFor('/kurs/attestatsiya/natija'), '/kurs/attestatsiya/natija');
});
