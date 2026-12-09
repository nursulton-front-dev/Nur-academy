import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSubject } from '../subjects';
import { ATTESTATSIYA_COURSE_ID } from '../courses';

test('the informatika course resolves by id, slug and title', () => {
  assert.equal(resolveSubject({ id: ATTESTATSIYA_COURSE_ID }), 'informatika');
  assert.equal(resolveSubject({ slug: 'attestatsiya' }), 'informatika');
  assert.equal(resolveSubject({ title: "Informatika o'qituvchilari attestatsiyasi" }), 'informatika');
});

test('named subjects win over the generic word "attestatsiya"', () => {
  assert.equal(resolveSubject({ title: 'Geografiya attestatsiyasi' }), 'geografiya');
  assert.equal(resolveSubject({ slug: 'ona-tili', title: 'Ona tili attestatsiyasi' }), 'ona-tili');
});

test('unknown courses fall back to "other"', () => {
  assert.equal(resolveSubject({ title: 'Kimyo' }), 'other');
});
