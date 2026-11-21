import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emailError, requiredPasswordError, newPasswordError, confirmPasswordError, translateAuthError, NEW_PASSWORD_MIN,
} from '../authValidation';

test('email: empty and malformed addresses get field errors', () => {
  assert.equal(emailError(''), 'Elektron pochtani kiriting.');
  assert.match(emailError('ustoz@pochta') ?? '', /notoʻgʻri/);
  assert.equal(emailError(' ustoz@pochta.uz '), null);
});

test('new passwords (sign-up and reset) need at least 15 characters', () => {
  assert.equal(NEW_PASSWORD_MIN, 15);
  assert.match(newPasswordError('a'.repeat(14), NEW_PASSWORD_MIN) ?? '', /15 ta/);
  assert.equal(newPasswordError('a'.repeat(15), NEW_PASSWORD_MIN), null);
});

test('length counts characters as seen, not UTF-16 units (oʻ = 2 chars)', () => {
  // 14 visible characters incl. the Uzbek modifier letter must still fail.
  assert.notEqual(newPasswordError('oʻqituvchi2026', NEW_PASSWORD_MIN), null);
  assert.equal(newPasswordError('oʻqituvchi 2026!', NEW_PASSWORD_MIN), null);
});

test('sign-in accepts any existing password length (old 6/8-char accounts)', () => {
  assert.equal(requiredPasswordError('abc123'), null);
  assert.equal(requiredPasswordError(''), 'Parolni kiriting.');
});

test('confirmation must match', () => {
  assert.equal(confirmPasswordError('abcdef', 'abcdef'), null);
  assert.equal(confirmPasswordError('abcdef', 'abcdeg'), 'Parollar mos kelmadi.');
});

test('existing email: no "already registered" wording, offers sign-in / reset instead', () => {
  const view = translateAuthError('User already registered');
  assert.equal(view.field, 'form');
  assert.equal(view.code, 'email_taken');
  assert.doesNotMatch(view.message, /allaqachon|mavjud|registered/i);
  assert.match(view.message, /tizimga kiring/);
  assert.match(view.message, /parolni tiklang/);
});

test('other server errors land on the field they concern', () => {
  assert.equal(translateAuthError('Invalid login credentials').field, 'form');
  assert.equal(translateAuthError('Password should be at least 6 characters').field, 'password');
  assert.equal(translateAuthError('anything', 429).field, 'form');
  assert.match(translateAuthError('Failed to fetch').message, /Internet/);
});
