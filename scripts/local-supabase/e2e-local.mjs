// End-to-end on the LOCAL Supabase (no request mocking): real Auth, PostgREST,
// check-answer Edge Function and Mailpit.
// Prereqs: local stack + `supabase functions serve` running, app built with the local
// URL into dist-local/ and served:  npx vite preview --outDir dist-local --port 4173
// Usage: node scripts/local-supabase/e2e-local.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localEnv } from './localEnv.mjs';
import { assertLocalStand } from '../test-env/assert-local.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './e2e-local-shots';
mkdirSync(OUT, { recursive: true });
const ENV = localEnv();
assertLocalStand(ENV, process.env.E2E_DIST || 'dist-local'); // exits(3) before the first request
const COURSE = '/kurs/attestatsiya';
const NATIJA = `${COURSE}/natija`;
const RUN = Date.now();
const A = { name: 'Dilnoza Karimova', email: `a-${RUN}@test.local`, password: 'Birinchi parol 2026!', next: 'Yangi kuchli parol 2026!' };
const B = { name: 'Bekzod Aliyev', email: `b-${RUN}@test.local`, password: 'Ikkinchi parol 2026!' };

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sql = (q) => execFileSync('psql', [ENV.dbUrl, '-At', '-F', '|', '-c', q], { encoding: 'utf8' }).trim();

// Every request the browser makes, to prove nothing reaches the cloud project.
const requests = [];
const cloudHits = [];
const checkAnswerCalls = [];

async function newProfile() {
  // Separate user-data dir = a clean browser profile (no storage, no cookies).
  const dir = mkdtempSync(join(tmpdir(), 'nur-e2e-'));
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    userDataDir: dir,
    protocolTimeout: 90000,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    requests.push(u);
    if (/\.supabase\.co/.test(u)) {
      cloudHits.push(u);
      return req.abort();
    }
    if (/google-analytics|googletagmanager|yandex|vercel-insights|_vercel/.test(u)) return req.abort();
    req.continue();
  });
  page.on('response', async (res) => {
    if (res.url().includes('/functions/v1/check-answer') && res.request().method() === 'POST') {
      let body = null;
      try { body = await res.json(); } catch { /* non-JSON */ }
      checkAnswerCalls.push({ status: res.status(), body });
    }
  });
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  return { browser, page, close: async () => { await browser.close(); rmSync(dir, { recursive: true, force: true }); } };
}

async function clickText(page, selector, label) {
  const h = await page.evaluateHandle(
    (sel, l) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null && el.textContent.trim().includes(l)) || null,
    selector,
    label
  );
  const el = h.asElement();
  if (!el) throw new Error(`no ${selector} "${label}" at ${page.url()}`);
  await el.click();
}
const waitText = (page, t, timeout = 20000) => page.waitForFunction((s) => document.body.textContent.includes(s), { timeout }, t);
const waitPath = (page, p, timeout = 20000) => page.waitForFunction((x) => location.pathname === x, { timeout }, p);

async function signUp(page, u) {
  await page.goto(`${BASE}/signup`, { waitUntil: 'networkidle2' });
  await page.type('#signup-name', u.name);
  await page.type('#signup-email', u.email);
  await page.type('#signup-password', u.password);
  await page.type('#signup-confirm', u.password);
  await page.click('button[type="submit"]');
  await waitPath(page, '/dashboard');
}
async function signIn(page, email, password, next = '') {
  await page.goto(`${BASE}/login${next ? `?next=${encodeURIComponent(next)}` : ''}`, { waitUntil: 'networkidle2' });
  await page.type('#login-email', email);
  await page.type('#login-password', password);
  await page.click('button[type="submit"]');
  await waitPath(page, next || '/dashboard');
}
async function topicTestsTile(page) {
  await page.goto(BASE + NATIJA, { waitUntil: 'networkidle2' });
  await page.waitForSelector('section[aria-label="Asosiy koʻrsatkichlar"]', { timeout: 20000 });
  return page.evaluate(() => {
    const tile = [...document.querySelectorAll('section[aria-label="Asosiy koʻrsatkichlar"] div')].find((d) => d.textContent.startsWith('Mavzu testlari'));
    return tile?.textContent ?? '';
  });
}

(async () => {
  // ── 0. Which API does the built app really call?
  const s1 = await newProfile();
  const { page } = s1;
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  const apiCalls = requests.filter((u) => /\/(auth|rest|functions)\/v1\//.test(u));
  check('browser: Supabase calls go to the local API (127.0.0.1:54321)', apiCalls.length > 0 && apiCalls.every((u) => u.startsWith(ENV.url)), [...new Set(apiCalls.map((u) => new URL(u).origin))].join(', '));
  check('browser: no request to the cloud project (*.supabase.co)', cloudHits.length === 0, `${cloudHits.length} hit(s)`);

  // ── 1. Register learner A, open a lesson
  await signUp(page, A);
  const userA = sql(`select id from auth.users where email = '${A.email}'`);
  check('A: registered through the UI (auth.users + profiles row)', !!userA && sql(`select count(*) from public.profiles where id = '${userA}'`) === '1', userA);
  await page.goto(BASE + COURSE, { waitUntil: 'networkidle2' });
  await waitText(page, 'Darsni boshlash');
  await clickText(page, 'main a', 'Darsni boshlash');
  await page.waitForFunction(() => location.pathname.includes('/dars/'), { timeout: 20000 });
  await page.waitForSelector('ol[aria-label="Dars qadamlari"]', { timeout: 20000 });
  check('A: lesson opens with its steps from the local DB', true, await page.evaluate(() => location.pathname));
  await page.screenshot({ path: join(OUT, 'local-lesson-1440.png') });

  // ── 2. Topic test t1: start → answer → finish
  await page.goto(`${BASE}${COURSE}/testlar`, { waitUntil: 'networkidle2' });
  await waitText(page, 'Mavzu testlari');
  await clickText(page, 'main button', 'Boshlash');
  await page.waitForFunction(() => location.pathname.includes('/imtihon/'), { timeout: 20000 });
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /boshlash/i.test(b.textContent)), { timeout: 20000 });
  await clickText(page, 'button', 'oshlash');
  await page.waitForFunction(() => document.querySelector('[data-answer-option]') || document.getElementById('exam-input-answer'), { timeout: 20000 });
  await sleep(800);
  const attempt = sql(`select id, course_id, cardinality(question_ids), exam_id_text, coalesce(finished_at::text,''), coalesce(total_score::text,'') from public.exam_attempts where user_id = '${userA}' order by started_at desc limit 1`);
  const [attemptId, courseId, qCount, examId] = attempt.split('|');
  check('DB: attempt row created with course_id and question_ids', !!attemptId && courseId === '0a7e57a7-0000-4000-8000-000000000001' && Number(qCount) > 0 && examId === 't1', attempt || '(no row)');
  let answered = 0;
  for (let i = 0; i < 60; i++) {
    const opts = await page.$$('[data-answer-option]');
    if (opts.length) await opts[0].click();
    else if (await page.$('#exam-input-answer')) await page.type('#exam-input-answer', '1');
    else break;
    answered++;
    const isLast = await page.evaluate(() => [...document.querySelectorAll('main button')].some((b) => b.offsetParent && b.textContent.trim() === 'Yakunlash' && b.className.includes('bg-cta')));
    if (isLast) break;
    await clickText(page, 'main button', 'Keyingi');
    await sleep(120);
  }
  await clickText(page, 'main button', 'Yakunlash');
  await waitText(page, 'Ha, yakunlash');
  await clickText(page, 'button', 'Ha, yakunlash');
  await page.waitForFunction(() => location.pathname.includes('/natija'), { timeout: 30000 });
  await sleep(1500);
  await page.screenshot({ path: join(OUT, 'local-test-result-1440.png'), fullPage: true });
  const call = checkAnswerCalls.at(-1);
  check('check-answer: processed the batch (HTTP 200, one result per answer)', call?.status === 200 && Object.keys(call?.body?.results ?? {}).length === answered, `HTTP ${call?.status}, results=${Object.keys(call?.body?.results ?? {}).length}, answered=${answered}${call?.body?.error ? `, error=${call.body.error}` : ''}`);
  const done = sql(`select coalesce(finished_at::text,'null'), coalesce(total_score::text,'null'), answers_review is not null from public.exam_attempts where id = '${attemptId}'`);
  const [finishedAt, score, review] = done.split('|');
  check('DB: finished attempt has a score (finished_at, total_score, answers_review)', finishedAt !== 'null' && score !== 'null' && review === 't', done);
  check('A (same session): Natija shows Mavzu testlari 1/8', (await topicTestsTile(page)).includes('1/8'));
  await s1.close();

  // ── 3. Clean browser profile, same learner → result from the server
  const s2 = await newProfile();
  await signIn(s2.page, A.email, A.password, NATIJA);
  const tileA = await topicTestsTile(s2.page);
  check('A (clean profile): Mavzu testlari 1/8 restored from the server', tileA.includes('1/8'), tileA);
  await s2.page.screenshot({ path: join(OUT, 'local-natija-clean-profile-1440.png'), fullPage: true });
  await s2.close();

  // ── 4. Second learner sees only their own (0/8)
  const s3 = await newProfile();
  await signUp(s3.page, B);
  const tileB = await topicTestsTile(s3.page);
  check('B: Mavzu testlari 0/8 (no leak from A)', tileB.includes('0/8'), tileB);
  await s3.close();

  // ── 5. Password recovery through Mailpit
  const s4 = await newProfile();
  const p4 = s4.page;
  await p4.goto(`${BASE}/forgot-password`, { waitUntil: 'networkidle2' });
  const sentAt = Date.now();
  await p4.type('#forgot-email', A.email);
  await p4.click('button[type="submit"]');
  await waitText(p4, 'Pochtangizni tekshiring');
  let link = null;
  for (let i = 0; i < 30 && !link; i++) {
    const list = await (await fetch(`${ENV.mailpit}/api/v1/search?query=${encodeURIComponent(`to:${A.email}`)}`)).json();
    const msg = (list.messages ?? []).find((m) => new Date(m.Created).getTime() >= sentAt - 5000);
    if (msg) {
      const full = await (await fetch(`${ENV.mailpit}/api/v1/message/${msg.ID}`)).json();
      link = (full.HTML || full.Text || '').match(/https?:\/\/[^"'\s<>]+\/auth\/v1\/verify[^"'\s<>]+/)?.[0]?.replace(/&amp;/g, '&') ?? null;
    }
    if (!link) await sleep(500);
  }
  check('Mailpit: recovery email received with a verify link', !!link, link ? new URL(link).origin + new URL(link).pathname : 'none');
  const redirectTo = link ? new URL(link).searchParams.get('redirect_to') : null;
  check('recovery link returns to exactly /reset-password on the app', redirectTo === `${BASE}/reset-password`, redirectTo ?? 'none');
  await p4.goto(link, { waitUntil: 'networkidle2' });
  await p4.waitForSelector('#reset-password', { timeout: 20000 });
  check('link opens the reset form', new URL(p4.url()).pathname === '/reset-password');
  await p4.type('#reset-password', A.next);
  await p4.type('#reset-confirm', A.next);
  await p4.click('button[type="submit"]');
  await waitText(p4, 'Parol yangilandi');
  check('new password accepted by local Auth (15-char minimum)', true);
  await s4.close();

  const s5 = await newProfile();
  await s5.page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await s5.page.type('#login-email', A.email);
  await s5.page.type('#login-password', A.password);
  await s5.page.click('button[type="submit"]');
  await waitText(s5.page, 'Elektron pochta yoki parol notoʻgʻri');
  check('old password no longer works', true);
  await signIn(s5.page, A.email, A.next);
  check('sign-in with the new password works', true);
  await s5.close();

  check('whole run: no request reached the cloud project', cloudHits.length === 0, `${cloudHits.length} hit(s)`);
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(2);
});
