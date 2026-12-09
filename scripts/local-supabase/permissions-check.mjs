// Allowed / forbidden actions for guest, two Free learners, a Pro learner and an admin, through
// the same REST API the app uses, on the LOCAL stand only (refuses any other URL).
// Usage: node scripts/local-supabase/permissions-check.mjs
import { execFileSync } from 'node:child_process';
import { localEnv } from './localEnv.mjs';

const E = localEnv();
const INF = '0a7e57a7-0000-4000-8000-000000000001';
const RUN = Date.now();
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sql = (q) => execFileSync('psql', [E.dbUrl, '-At', '-F', '|', '-c', q], { encoding: 'utf8' }).trim();
const H = (tok) => ({ apikey: E.anon, Authorization: `Bearer ${tok ?? E.anon}`, 'Content-Type': 'application/json' });
const rest = async (tok, path, init = {}) => {
  const r = await fetch(`${E.url}/rest/v1/${path}`, { ...init, headers: { ...H(tok), ...(init.headers || {}) } });
  const text = await r.text();
  let body = null;
  try { body = JSON.parse(text); } catch { body = text; }
  return { status: r.status, body };
};
const rows = (r) => (Array.isArray(r.body) ? r.body.length : -1);

async function account(label) {
  const email = `perm-${label}-${RUN}@test.local`;
  const r = await fetch(`${E.url}/auth/v1/signup`, { method: 'POST', headers: H(), body: JSON.stringify({ email, password: 'Ruxsat tekshiruvi 2026!' }) }).then((x) => x.json());
  return { email, token: r.access_token, id: r.user.id };
}

(async () => {
  const [a, b, p, adm] = [await account('free-a'), await account('free-b'), await account('pro'), await account('admin')];
  sql(`update public.profiles set is_admin = true where id = '${adm.id}'`); // bootstrap admin as the DB owner
  const rpcTier = (tok, user, tier) => rest(tok, 'rpc/admin_set_subscription_tier', { method: 'POST', body: JSON.stringify({ p_user: user, p_tier: tier }) });

  // Tier changes
  check('Free learner cannot make anyone Pro (admin RPC refused)', (await rpcTier(a.token, a.id, 'pro')).status >= 400);
  check('admin grants Pro through the RPC', (await rpcTier(adm.token, p.id, 'pro')).status < 300 && sql(`select subscription_tier from profiles where id='${p.id}'`) === 'pro');
  const selfUp = await rest(a.token, `profiles?id=eq.${a.id}`, { method: 'PATCH', body: JSON.stringify({ is_admin: true, subscription_tier: 'pro' }) });
  check('learner cannot set own is_admin / subscription_tier', selfUp.status === 403 && sql(`select is_admin::text||subscription_tier from profiles where id='${a.id}'`) === 'falsefree', `HTTP ${selfUp.status}`);
  const nameUp = await rest(a.token, `profiles?id=eq.${a.id}`, { method: 'PATCH', body: JSON.stringify({ full_name: 'Aziza Free' }) });
  check('learner can still change own name', nameUp.status < 300 && sql(`select full_name from profiles where id='${a.id}'`) === 'Aziza Free');

  // Guest
  for (const t of ['lessons', 'lesson_steps', 'lesson_step_translations', 'question_bank_translations', 'courses', 'ai_explanations']) {
    const r = await rest(null, `${t}?select=*&limit=1`);
    check(`guest cannot read ${t}`, r.status === 401 || r.status === 403 || rows(r) === 0, `HTTP ${r.status}, rows ${rows(r)}`);
  }

  // Enrollment
  const proEnroll = await rest(a.token, 'enrollments', { method: 'POST', body: JSON.stringify({ user_id: a.id, course_id: INF, tier: 'pro' }) });
  check('learner cannot enroll with tier=pro', proEnroll.status >= 400, `HTTP ${proEnroll.status}`);
  const okEnroll = await rest(a.token, 'enrollments', { method: 'POST', body: JSON.stringify({ user_id: a.id, course_id: INF }) });
  check('learner enrolls (tier defaults to free)', okEnroll.status < 300 && sql(`select tier from enrollments where user_id='${a.id}'`) === 'free');
  const secret = sql(`insert into courses (title, slug, is_published) values ('Yashirin kurs ${RUN}', 'secret-${RUN}', false) returning id`).split('\n')[0];
  const mod = sql(`insert into modules (course_id, order_index) values ('${secret}', 1) returning id`).split('\n')[0];
  sql(`insert into lessons (module_id, order_index, content) values ('${mod}', 1, 'maxfiy matn')`);
  check('unpublished course without preview: lessons hidden, enrollment refused',
    rows(await rest(a.token, `lessons?module_id=eq.${mod}`)) === 0 && (await rest(a.token, 'enrollments', { method: 'POST', body: JSON.stringify({ user_id: a.id, course_id: secret }) })).status >= 400);
  check('admin sees the unpublished lesson', rows(await rest(adm.token, `lessons?module_id=eq.${mod}`)) === 1);

  // Tier gating of lesson content
  const lesson3 = sql(`select l.id from lessons l join modules m on m.id=l.module_id join lesson_steps s on s.lesson_id=l.id where m.course_id='${INF}' and m.order_index>=3 limit 1`);
  const lesson1 = sql(`select l.id from lessons l join modules m on m.id=l.module_id join lesson_steps s on s.lesson_id=l.id where m.course_id='${INF}' and m.order_index=1 limit 1`);
  const access = async (tok, id) => (await rest(tok, 'rpc/lesson_access', { method: 'POST', body: JSON.stringify({ p_lesson: id }) })).body;
  if (lesson3) {
    check('Free: module ≥3 steps hidden, lesson_access = locked_tier', rows(await rest(a.token, `lesson_steps?lesson_id=eq.${lesson3}`)) === 0 && (await access(a.token, lesson3)) === 'locked_tier');
    check('Pro: module ≥3 steps visible, lesson_access = ok', rows(await rest(p.token, `lesson_steps?lesson_id=eq.${lesson3}`)) > 0 && (await access(p.token, lesson3)) === 'ok');
  } else {
    check('Free/Pro module ≥3 gating', false, 'no lesson with steps in module ≥3 on this stand (NOT CHECKED)');
  }
  if (lesson1) check('Free: module 1 steps visible', rows(await rest(a.token, `lesson_steps?lesson_id=eq.${lesson1}`)) > 0);

  // Isolation between learners
  const qids = sql(`select string_agg(id::text, ',') from (select id from question_bank where course_id='${INF}' and status='published' limit 50) q`).split(',');
  const attempt = (u, examId, n = 50) => rest(u.token, 'exam_attempts', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ user_id: u.id, course_id: INF, exam_id_text: examId, question_ids: qids.slice(0, n) }) });
  await attempt(b, 't1', 15);
  await rest(b.token, 'lesson_notes', { method: 'POST', body: JSON.stringify({ user_id: b.id, lesson_id: lesson1, fact_1: 'b-ning fikri' }) });
  check('B really has an attempt and a note (so the isolation check is not vacuous)',
    Number(sql(`select count(*) from exam_attempts where user_id='${b.id}'`)) > 0 && Number(sql(`select count(*) from lesson_notes where user_id='${b.id}'`)) === 1);
  check("A cannot read B's attempts, notes, progress, profile, enrollments",
    rows(await rest(a.token, `exam_attempts?user_id=eq.${b.id}`)) === 0 && rows(await rest(a.token, `lesson_notes?user_id=eq.${b.id}`)) === 0
      && rows(await rest(a.token, `progress?user_id=eq.${b.id}`)) === 0 && rows(await rest(a.token, `profiles?id=eq.${b.id}`)) === 0
      && rows(await rest(a.token, `enrollments?user_id=eq.${b.id}`)) === 0);
  const forged = await rest(a.token, 'exam_attempts', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ user_id: b.id, course_id: INF, exam_id_text: 't2', question_ids: qids.slice(0, 15) }) });
  check("A's insert for B's user_id is rewritten to A (or refused)", forged.status >= 400 || forged.body?.[0]?.user_id === a.id, `HTTP ${forged.status}`);

  // Free limits on the server, including simultaneous clicks
  const mocks = await Promise.all([attempt(a, 'e1'), attempt(a, 'e1'), attempt(a, 'e2')]);
  const okMocks = mocks.filter((r) => r.status < 300).length;
  check('Free: 3 simultaneous mock starts → exactly 2 attempts, third refused with TIER_LIMIT', okMocks === 2 && mocks.some((r) => JSON.stringify(r.body).includes('TIER_LIMIT')), `ok=${okMocks}`);
  check('Free: topic tests stay unlimited', (await attempt(a, 't3', 15)).status < 300 && (await attempt(a, 't3', 15)).status < 300);
  const diag = (u) => rest(u.token, 'diagnostic_attempts', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ user_id: u.id, course_id: INF, question_ids: qids }) });
  const diags = await Promise.all([diag(b), diag(b)]);
  check('Free: double-click on diagnostic start → one attempt', diags.filter((r) => r.status < 300).length === 1 && Number(sql(`select count(*) from diagnostic_attempts where user_id='${b.id}'`)) === 1);
  const proMocks = await Promise.all([attempt(p, 'e1'), attempt(p, 'e1'), attempt(p, 'e2')]);
  check('Pro: mock attempts not limited', proMocks.every((r) => r.status < 300));

  // Keys
  check('answer keys unreadable for learners and admins through the API', (await rest(a.token, 'question_keys?select=*&limit=1')).status >= 400 && (await rest(adm.token, 'question_keys?select=*&limit=1')).status >= 400);

  sql(`delete from lessons where module_id='${mod}'; delete from modules where id='${mod}'; delete from courses where id='${secret}'`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} permission checks passed (LOCAL DB)`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
