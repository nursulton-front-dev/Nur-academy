// Exam-attempt insert rule on the LOCAL Supabase, through PostgREST as a signed-in
// learner (the same path the app uses). Usage: node scripts/local-supabase/check-attempt-rule.mjs
import { randomUUID } from 'node:crypto';
import { localEnv } from './localEnv.mjs';

const { url, anon } = localEnv();
const COURSE = '0a7e57a7-0000-4000-8000-000000000001';
const t1 = Array.from({ length: 25 }, (_, i) => `0a7eb000-0000-4000-8000-0000000000${String(i + 1).padStart(2, '0')}`);
const ped = Array.from({ length: 40 }, (_, i) => `0a7eb100-0000-4000-8000-0000000000${String(i + 1).padStart(2, '0')}`);
const pool = [...t1, ...ped];

const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

async function signUp() {
  const email = `rule-${Date.now()}@test.local`;
  const res = await fetch(`${url}/auth/v1/signup`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Sinov parol 2026!', data: { full_name: 'Rule check' } }),
  });
  const body = await res.json();
  if (!body.access_token) throw new Error(`signup failed: ${JSON.stringify(body)}`);
  return body.access_token;
}

async function insertAttempt(token, examId, count) {
  const res = await fetch(`${url}/rest/v1/exam_attempts`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ id: randomUUID(), course_id: COURSE, exam_id_text: examId, question_ids: pool.slice(0, count), started_at: new Date().toISOString() }),
  });
  return { status: res.status, message: res.status >= 400 ? (await res.json()).message : '' };
}

const token = await signUp();
const cases = [
  ['topic t1, 15 questions (current app format)', 't1', 15, true],
  ['topic t3, 20 questions', 't3', 20, true],
  ['topic t1, 12 questions (domain has fewer)', 't1', 12, true],
  ['topic t1, 21 questions', 't1', 21, false],
  ['mock e1, 50 questions (existing format)', 'e1', 50, true],
  ['mock e1, 20 questions (existing format)', 'e1', 20, true],
  ['mock e1, 15 questions', 'e1', 15, false],
  ['non-topic id "tx", 15 questions', 'tx', 15, false],
];
for (const [name, examId, count, allowed] of cases) {
  const r = await insertAttempt(token, examId, count);
  const ok = allowed ? r.status === 201 : r.status === 400;
  check(`${name}: ${allowed ? 'accepted' : 'rejected'}`, ok, `HTTP ${r.status}${r.message ? ` ${r.message}` : ''}`);
}
console.log(`\n${results.filter(Boolean).length}/${results.length} checks passed`);
process.exit(results.every(Boolean) ? 0 : 1);
