// Browser run of the Geografiya pilot lesson (package C, M6-D5) on the LOCAL Supabase.
// No request mocking except the two deliberate check-answer outages in step 3.
// Prereqs: local stack running with migration 20261121180000 + m6d5.local-seed.sql applied,
// app built with VITE_GEOGRAFIYA_PILOT=1 and the local URL into dist-local/, served on 4173.
// Usage: node scripts/geografiya-pilot/e2e-pilot.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localEnv } from '../local-supabase/localEnv.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './e2e-pilot-shots';
mkdirSync(OUT, { recursive: true });
const ENV = localEnv();
const GEO = '0c7e57a7-0000-4000-8000-000000000003';
const INF = '0a7e57a7-0000-4000-8000-000000000001';
const LESSON = '/kurs/geografiya/dars/M6-D5';
const NATIJA = '/kurs/attestatsiya/natija';
const RUN = Date.now();
const U = { name: 'Gulnora Pilot', email: `geo-${RUN}@test.local`, password: 'Geografiya pilot 2026!' };
const SOURCE = JSON.parse(readFileSync(new URL('./m6d5.source.json', import.meta.url), 'utf8'));

// Planned answers: key everywhere except three items, each with a different named mistake.
const WRONG = { 'M6-D5-M01': 'A', 'M6-D5-M04': 'B', 'M6-D5-M11': 'A' };
const PLAN = SOURCE.items.map((it) => ({ id: it.uuid, sid: it.source_id, pick: WRONG[it.source_id] ?? it.key }));
const EXPECT_CORRECT = PLAN.filter((p) => !WRONG[p.sid]).length;

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sql = (q) => execFileSync('psql', [ENV.dbUrl, '-At', '-F', '|', '-c', q], { encoding: 'utf8' }).trim();
const requests = [];
const cloudHits = [];
let outage = 'none'; // 'none' | 'drop-request' | 'drop-response'
const forwarded = [];

async function newProfile(width = 1440, height = 900) {
  const dir = mkdtempSync(join(tmpdir(), 'nur-geo-e2e-'));
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: true, userDataDir: dir, protocolTimeout: 90000,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.setRequestInterception(true);
  page.on('request', async (req) => {
    const u = req.url();
    requests.push(u);
    if (/\.supabase\.co/.test(u)) { cloudHits.push(u); return req.abort(); }
    if (/google-analytics|googletagmanager|yandex|vercel-insights|_vercel/.test(u)) return req.abort();
    const isCheck = u.includes('/functions/v1/check-answer') && req.method() === 'POST';
    if (isCheck && outage === 'drop-request') return req.abort('failed');
    if (isCheck && outage === 'drop-response') {
      // The server receives and grades the request; the browser never sees the answer.
      const res = await fetch(u, { method: 'POST', headers: req.headers(), body: req.postData() }); // deprecated sync accessor is fine for small JSON bodies
      forwarded.push(res.status);
      return req.abort('failed');
    }
    req.continue();
  });
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  return { browser, page, close: async () => { await browser.close(); rmSync(dir, { recursive: true, force: true }); } };
}

async function clickText(page, selector, label) {
  const h = await page.evaluateHandle(
    (sel, l) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null && el.textContent.trim().includes(l)) || null,
    selector, label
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
async function signIn(page, email, password, next) {
  await page.goto(`${BASE}/login?next=${encodeURIComponent(next)}`, { waitUntil: 'networkidle2' });
  await page.type('#login-email', email);
  await page.type('#login-password', password);
  await page.click('button[type="submit"]');
  await waitPath(page, next);
}
async function topicTestsTile(page) {
  await page.goto(BASE + NATIJA, { waitUntil: 'networkidle2' });
  await page.waitForSelector('section[aria-label="Asosiy koʻrsatkichlar"]', { timeout: 20000 });
  return page.evaluate(() => [...document.querySelectorAll('section[aria-label="Asosiy koʻrsatkichlar"] div')]
    .find((d) => d.textContent.startsWith('Mavzu testlari'))?.textContent ?? '');
}

async function informatikaTopicTest(page) {
  await page.goto(`${BASE}/kurs/attestatsiya/testlar`, { waitUntil: 'networkidle2' });
  await waitText(page, 'Mavzu testlari');
  await clickText(page, 'main button', 'Boshlash');
  await page.waitForFunction(() => location.pathname.includes('/imtihon/'), { timeout: 20000 });
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /boshlash/i.test(b.textContent)), { timeout: 20000 });
  await clickText(page, 'button', 'oshlash');
  await page.waitForFunction(() => document.querySelector('[data-answer-option]') || document.getElementById('exam-input-answer'), { timeout: 20000 });
  await sleep(800);
  for (let i = 0; i < 60; i++) {
    const opts = await page.$$('[data-answer-option]');
    if (opts.length) await opts[0].click();
    else if (await page.$('#exam-input-answer')) await page.type('#exam-input-answer', '1');
    else break;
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
}

const informatikaSnapshot = (uid) => sql(
  `select count(*), coalesce(string_agg(exam_id_text || ':' || coalesce(total_score::text,'-'), ',' order by started_at), '')
   from public.exam_attempts where user_id = '${uid}' and course_id = '${INF}'`
) + '|progress=' + sql(`select count(*) from public.progress where user_id = '${uid}'`);
const pilotAttempts = (uid) => sql(
  `select count(*), count(finished_at), coalesce(string_agg(coalesce(total_score::text,'null'), ','), '')
   from public.exam_attempts where user_id = '${uid}' and course_id = '${GEO}' and exam_id_text = 'lesson:M6-D5'`
);

async function answerAll(page) {
  for (let i = 0; i < PLAN.length; i++) {
    await page.evaluate((n) => document.querySelectorAll('nav[aria-label="Savollar"] button')[n].click(), i);
    await page.waitForFunction((sid) => document.body.textContent.includes(sid), { timeout: 5000 }, PLAN[i].sid);
    await page.click(`[role="radiogroup"] button[data-option="${PLAN[i].pick}"]`);
  }
}
const alertText = (page) => page.evaluate(() => document.querySelector('[data-testid="pilot-alert"]')?.textContent ?? '');
const answeredText = (page) => page.evaluate(() => document.querySelector('[data-testid="pilot-answered"]')?.textContent ?? '');
const submitLabel = (page) => page.evaluate(() => document.querySelector('[data-testid="pilot-submit"]')?.textContent ?? '');

(async () => {
  // ── 1. Learner with informatika progress (one graded topic test)
  const s1 = await newProfile();
  const p = s1.page;
  await signUp(p, U);
  const uid = sql(`select id from auth.users where email = '${U.email}'`);
  check('learner registered through the UI', !!uid, uid);
  await informatikaTopicTest(p);
  const infTileBefore = await topicTestsTile(p);
  const infBefore = informatikaSnapshot(uid);
  check('informatika baseline: topic test graded, Natija 1/8', infTileBefore.includes('1/8'), `${infTileBefore} · DB ${infBefore}`);

  // ── 2. Pilot lesson opens in the geografiya interface
  await p.goto(BASE + LESSON, { waitUntil: 'networkidle2' });
  await p.waitForSelector('[data-testid="pilot-stem"]', { timeout: 20000 });
  const view = await p.evaluate(() => ({
    title: document.querySelector('h1')?.textContent,
    badge: document.body.textContent.includes('Pilot: C paketi'),
    png: [...document.querySelectorAll('figure img')].filter((i) => i.offsetParent && i.naturalWidth > 0).map((i) => i.getAttribute('src')),
    table: !!document.querySelector('[data-testid="pilot-climate-table"]'),
    questions: document.querySelectorAll('nav[aria-label="Savollar"] button').length,
  }));
  check('lesson M6-D5 renders: title, pilot badge, both PNG figures, data table, 15 questions',
    view.title?.includes('Klimatogramma') && view.badge && view.png.length === 2 && view.table && view.questions === 15, JSON.stringify(view));
  await p.screenshot({ path: join(OUT, 'pilot-lesson-1440.png'), fullPage: true });

  // ── 3a. Check unavailable: request never reaches the server
  await answerAll(p);
  check('all 15 answers selected', (await answeredText(p)).trim() === '15 / 15', await answeredText(p));
  outage = 'drop-request';
  await p.click('[data-testid="pilot-submit"]');
  await p.waitForSelector('[data-testid="pilot-alert"]', { timeout: 20000 });
  const a1 = await alertText(p);
  const after1 = pilotAttempts(uid);
  check('outage (request lost): message shown, answers kept, retry offered, no score',
    /saqlandi/.test(a1) && (await answeredText(p)).trim() === '15 / 15' && (await submitLabel(p)).includes('Qayta yuborish')
      && !(await p.$('[data-testid="pilot-result"]')), `alert="${a1.trim()}" · DB attempts|finished|scores = ${after1}`);
  check('DB after outage 1: one attempt, not finished, no score', after1 === '1|0|null', after1);
  await p.screenshot({ path: join(OUT, 'pilot-outage-1440.png') });

  // ── 3b. Reload while still pending: the draft and the pending state survive
  outage = 'none';
  await p.reload({ waitUntil: 'networkidle2' });
  await p.waitForSelector('[data-testid="pilot-alert"]', { timeout: 20000 });
  check('after reload: pending answers restored (15/15) with "tekshirilmay qoldi" notice',
    (await answeredText(p)).trim() === '15 / 15' && (await alertText(p)).includes('tekshirilmay qoldi'), (await alertText(p)).trim());

  // ── 3c. Server grades, response lost, then the learner retries
  outage = 'drop-response';
  await p.click('[data-testid="pilot-submit"]');
  await p.waitForFunction(() => document.querySelector('[data-testid="pilot-submit"]')?.textContent.includes('Qayta yuborish')
    && !document.querySelector('[data-testid="pilot-submit"]')?.disabled, { timeout: 20000 });
  const after2 = pilotAttempts(uid);
  check('outage (response lost): server graded it, browser shows retry, still no score on screen',
    forwarded.at(-1) === 200 && !(await p.$('[data-testid="pilot-result"]')), `server HTTP ${forwarded.at(-1)} · DB ${after2}`);
  outage = 'none';
  await p.click('[data-testid="pilot-submit"]');
  await p.waitForSelector('[data-testid="pilot-result"]', { timeout: 20000 });
  const score = await p.evaluate(() => document.querySelector('[data-testid="pilot-score"]')?.textContent);
  const after3 = pilotAttempts(uid);
  const expectPct = Math.round((EXPECT_CORRECT / 15) * 100);
  check(`retry returns the saved grading: ${EXPECT_CORRECT}/15, exactly one attempt in DB`,
    score === `${EXPECT_CORRECT}/15` && after3 === `1|1|${expectPct}`, `screen ${score} · DB attempts|finished|scores = ${after3}`);
  const wrongNotes = await p.evaluate(() => [...document.querySelectorAll('[data-testid="pilot-result"] li')]
    .map((li) => li.querySelector('.text-rose-600')?.textContent ?? '').filter(Boolean));
  check('each wrong answer shows the note for the chosen option', wrongNotes.length === 3
    && wrongNotes.some((t) => t.startsWith('A nega') && t.includes('Yog‘in chap o‘qda'))
    && wrongNotes.some((t) => t.startsWith('B nega') && t.includes('1,48 + 31'))
    && wrongNotes.some((t) => t.startsWith('A nega') && t.includes('dekabr')), wrongNotes.map((t) => t.slice(0, 60)).join(' | '));
  await p.screenshot({ path: join(OUT, 'pilot-result-1440.png'), fullPage: true });

  // ── 4. Sign out through the UI; local draft keys are gone
  await p.click('button[aria-label^="Profil:"]');
  await clickText(p, 'button[role="menuitem"]', 'Tizimdan chiqish');
  await waitPath(p, '/');
  const leftover = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('nur_geo')));
  check('signed out; no nur_geo* keys left in this browser', leftover.length === 0, JSON.stringify(leftover));
  await s1.close();

  // ── 5. Clean profile, same learner: result from the server, informatika unchanged
  const s2 = await newProfile();
  await signIn(s2.page, U.email, U.password, LESSON);
  await s2.page.waitForSelector('[data-testid="pilot-result"]', { timeout: 20000 });
  const restored = await s2.page.evaluate(() => ({
    score: document.querySelector('[data-testid="pilot-score"]')?.textContent,
    origin: document.querySelector('[data-testid="pilot-result-origin"]')?.textContent,
  }));
  check('clean session: pilot result restored from the server', restored.score === `${EXPECT_CORRECT}/15` && restored.origin?.includes('serverdan tiklandi'), JSON.stringify(restored));
  const infTileAfter = await topicTestsTile(s2.page);
  const infAfter = informatikaSnapshot(uid);
  check('informatika progress unchanged (Natija tile and DB rows)', infTileAfter === infTileBefore && infAfter === infBefore, `before ${infBefore} · after ${infAfter}`);
  await s2.close();

  // ── 6. Phone width 390: figure labels readable, no horizontal scroll
  const s3 = await newProfile(390, 844);
  await signIn(s3.page, U.email, U.password, LESSON);
  await s3.page.waitForSelector('[data-testid="pilot-climograph-svg"]', { timeout: 20000 });
  const m = await s3.page.evaluate(() => {
    const out = {};
    for (const id of ['pilot-climograph-svg', 'pilot-seasonal-svg']) {
      const svg = document.querySelector(`[data-testid="${id}"]`);
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      const sizes = [...svg.querySelectorAll('text')].map((t) => Number(t.getAttribute('font-size')) * scale);
      const vb = svg.viewBox.baseVal;
      const texts = [...svg.querySelectorAll('text')];
      const outside = texts.filter((t) => { const bb = t.getBBox(); return bb.x < 0 || bb.x + bb.width > vb.width || bb.y < 0 || bb.y + bb.height > vb.height; }).map((t) => t.textContent);
      const boxes = texts.map((t) => t.getBBox());
      let overlaps = 0;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const A = boxes[i], B = boxes[j];
        if (A.x < B.x + B.width && B.x < A.x + A.width && A.y < B.y + B.height && B.y < A.y + A.height) overlaps++;
      }
      out[id] = { visible: svg.getBoundingClientRect().width > 0, minPx: Math.min(...sizes).toFixed(1), renderedW: Math.round(svg.getBoundingClientRect().width), outside, overlaps };
    }
    const png = document.querySelector('figure img');
    out.pngHidden = png.offsetParent === null;
    out.scrollW = document.documentElement.scrollWidth;
    // What the package PNG would give at this width: ~26 px labels on a 1971 px canvas.
    out.pngLabelPxIfShown = (26 * (document.querySelector('figure').clientWidth - 24) / 1971).toFixed(1);
    return out;
  });
  check('390 px: SVG figures shown, every label >= 12 CSS px, inside the figure, no overlapping labels, PNG hidden, no horizontal scroll',
    ['pilot-climograph-svg', 'pilot-seasonal-svg'].every((k) => m[k].visible && Number(m[k].minPx) >= 12 && m[k].outside.length === 0 && m[k].overlaps === 0)
      && m.pngHidden && m.scrollW <= 390, JSON.stringify(m));
  await s3.page.evaluate(() => document.getElementById('R-M6-01').scrollIntoView());
  await s3.page.screenshot({ path: join(OUT, 'pilot-figure-390.png') });
  await s3.page.evaluate(() => document.querySelector('[data-testid="pilot-result"]').scrollIntoView());
  await s3.page.screenshot({ path: join(OUT, 'pilot-result-390.png') });

  // ── 7. Public status unchanged
  await s3.page.goto(`${BASE}/courses`, { waitUntil: 'networkidle2' });
  await waitText(s3.page, 'Rejadagi kurslar');
  const catalog = await s3.page.evaluate(() => {
    const up = document.getElementById('rejadagi-kurslar')?.textContent ?? '';
    return { upcoming: up.includes('Geografiya attestatsiyasi') && up.includes('Tayyorlanmoqda'), openCount: document.body.textContent.match(/(\d+) ta ochiq kurs/)?.[1] };
  });
  const published = sql(`select is_published from public.courses where id = '${GEO}'`);
  check('catalog: Geografiya still "Tayyorlanmoqda", not an open course; DB is_published=false',
    catalog.upcoming && catalog.openCount === '1' && published === 'f', `${JSON.stringify(catalog)} · is_published=${published}`);
  await s3.close();

  const apiCalls = requests.filter((u) => /\/(auth|rest|functions)\/v1\//.test(u));
  check('every Supabase call went to the local API; zero cloud requests',
    apiCalls.length > 0 && apiCalls.every((u) => u.startsWith(ENV.url)) && cloudHits.length === 0, `${apiCalls.length} local calls, ${cloudHits.length} cloud`);

  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ run: RUN, user: U.email, results }, null, 1));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error('E2E crashed:', err);
  process.exit(2);
});
