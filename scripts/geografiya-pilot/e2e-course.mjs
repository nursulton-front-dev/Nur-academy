// Learner path through the Geografiya course built from package C, on the LOCAL stand.
// Catalog → course table of contents → every lesson (title + text checked against course.json)
// → M6-D5 lecture, figures, worked example, materials, practice; phone width; old results.
// Prereqs: local stack (M6 seed + migration 20261121180000 applied), dist-local built with
// VITE_GEOGRAFIYA_PACKAGE_C=1 and the local URL, served on 4173.
// Usage: node scripts/geografiya-pilot/e2e-course.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localEnv } from '../local-supabase/localEnv.mjs';
import { assertLocalStand } from '../test-env/assert-local.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './e2e-course-shots';
mkdirSync(OUT, { recursive: true });
const ENV = localEnv();
assertLocalStand(ENV, 'dist-local');
const COURSE = JSON.parse(readFileSync(new URL('../../src/data/geografiya/c/course.json', import.meta.url), 'utf8'));
const GEO = '0c7e57a7-0000-4000-8000-000000000003';
const RUN = Date.now();
const U = { name: 'Malika Oqiydi', email: `geo-course-${RUN}@test.local`, password: 'Geografiya kursi 2026!' };
const OLD = { email: 'geo-1795266661598@test.local', password: 'Geografiya pilot 2026!' }; // earlier pilot learner

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sql = (q) => execFileSync('psql', [ENV.dbUrl, '-At', '-F', '|', '-c', q], { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const requests = [];
const cloudHits = [];
const norm = (s) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

async function newProfile(width = 1440, height = 900) {
  const dir = mkdtempSync(join(tmpdir(), 'nur-geo-course-'));
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, userDataDir: dir, protocolTimeout: 120000, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    requests.push(u);
    if (/\.supabase\.co/.test(u)) { cloudHits.push(u); return req.abort(); }
    if (/google-analytics|googletagmanager|yandex|vercel-insights|_vercel/.test(u)) return req.abort();
    req.continue();
  });
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  return { page, close: async () => { await browser.close(); rmSync(dir, { recursive: true, force: true }); } };
}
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
async function openFromToc(page, lesson) {
  await page.goto(`${BASE}/kurs/geografiya#mundarija`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('[data-testid="toc"]', { timeout: 20000 });
  const ok = await page.evaluate((sid, title) => {
    const btn = [...document.querySelectorAll('[data-testid="toc"] button')].find((b) => b.textContent.includes(sid) && b.textContent.includes(title));
    if (!btn) return false;
    btn.click();
    return true;
  }, lesson.sourceId, lesson.title);
  if (!ok) return false;
  await page.waitForSelector(`[data-testid="c-lesson"][data-lesson="${lesson.lessonKey}"]`, { timeout: 20000 });
  return true;
}
const firstMd = (l) => norm(l.blocks.find((b) => b.type === 'md').markdown).slice(0, 70);
const lastMd = (l) => norm([...l.blocks].reverse().find((b) => b.type === 'md' && !b.markdown.startsWith('###')).markdown).slice(0, 70);

async function svgMetrics(page, ids) {
  return page.evaluate((ids) => Object.fromEntries(ids.map((id) => {
    const svg = document.querySelector(`[data-testid="svg-${id}"]`);
    if (!svg || svg.getBoundingClientRect().width === 0) return [id, { visible: false }];
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    const texts = [...svg.querySelectorAll('text')];
    const vb = svg.viewBox.baseVal;
    const boxes = texts.map((t) => t.getBBox());
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const A = boxes[i], B = boxes[j];
      if (A.x < B.x + B.width && B.x < A.x + A.width && A.y < B.y + B.height && B.y < A.y + A.height) overlaps++;
    }
    const outside = boxes.filter((b) => b.x < 0 || b.y < 0 || b.x + b.width > vb.width || b.y + b.height > vb.height).length;
    return [id, { visible: true, minPx: +(Math.min(...texts.map((t) => +t.getAttribute('font-size'))) * scale).toFixed(1), overlaps, outside }];
  })), ids);
}

(async () => {
  // ── 1. Catalog → course (the only way in without a typed URL)
  const s1 = await newProfile();
  const p = s1.page;
  await signUp(p, U);
  const uid = sql(`select id from auth.users where email = '${U.email}'`);
  await p.goto(`${BASE}/courses`, { waitUntil: 'networkidle2' });
  await p.waitForSelector('[data-testid="preview-geografiya"]', { timeout: 20000 });
  const card = await p.evaluate(() => document.getElementById('rejadagi-kurslar')?.textContent ?? '');
  check('catalog: Geografiya card still "Tayyorlanmoqda" + "Kursga yozilish hali ochilmagan", preview link present',
    card.includes('Tayyorlanmoqda') && card.includes('Kursga yozilish hali ochilmagan'));
  await p.click('[data-testid="preview-geografiya"]');
  await p.waitForSelector('[data-testid="toc"]', { timeout: 20000 });
  const toc = await p.evaluate(() => ({
    heading: document.getElementById('mundarija-heading')?.textContent,
    modules: [...document.querySelectorAll('[data-testid="toc"] h3')].map((h) => h.textContent),
    lessons: document.querySelectorAll('[data-testid="toc"] > div button[class*="text-left"]').length,
  }));
  const expectModules = COURSE.modules.map((m) => m.title);
  check('TOC: 8 package C modules with their titles, 32 lessons', toc.modules.length === 8 && expectModules.every((t, i) => toc.modules[i] === t) && toc.lessons >= 32,
    `${toc.heading}; buttons=${toc.lessons}`);
  await p.evaluate(() => document.getElementById('mundarija').scrollIntoView());
  await sleep(300);
  await p.screenshot({ path: join(OUT, '1-oglavlenie-1440.png') });

  // ── 2. Every lesson from the TOC: its own title and its own text, no "[object Object]"
  let textOk = 0;
  const bad = [];
  for (const l of COURSE.lessons) {
    const opened = await openFromToc(p, l);
    const got = opened ? await p.evaluate(() => ({
      h1: document.querySelector('[data-testid="dars"] h1')?.textContent ?? '',
      body: document.querySelector('[data-testid="lesson-body"]')?.textContent.replace(/\s+/g, ' ') ?? '',
    })) : { h1: '', body: '' };
    const ok = got.h1 === l.title && got.body.includes(firstMd(l)) && got.body.includes(lastMd(l)) && !got.body.includes('[object Object]');
    if (ok) textOk++; else bad.push(l.sourceId);
  }
  check('each of 32 TOC entries opens its own lesson (title + first and last paragraph of its source text)', textOk === 32, `${textOk}/32${bad.length ? ' bad: ' + bad.join(',') : ''}`);

  // ── 3. M6-D5: order Dars → Materiallar → Mashq; figures beside their paragraphs
  const m6d5 = COURSE.lessons.find((l) => l.sourceId === 'M6-D5');
  await openFromToc(p, m6d5);
  const layout = await p.evaluate(() => {
    const top = (sel) => document.querySelector(sel)?.getBoundingClientRect().top ?? -1;
    const body = document.querySelector('[data-testid="lesson-body"]');
    const kids = [...body.children].map((c) => (c.querySelector('figure')?.id ?? c.querySelector('[data-testid]')?.dataset.testid ?? c.textContent.slice(0, 30)));
    const figBefore = (id) => {
      const fig = document.getElementById(id);
      let prev = fig.parentElement.previousElementSibling;
      return prev?.textContent.replace(/\s+/g, ' ').slice(0, 40) ?? '';
    };
    return { dars: top('[data-testid="dars"]'), materials: top('[data-testid="materials"]'), mashq: top('[data-testid="mashq"]'),
      h1: document.querySelector('[data-testid="dars"] h1').textContent, afterR01: figBefore('R-M6-01'), afterR02: figBefore('R-M6-02'),
      example: !!document.querySelector('[data-testid="worked-example"]'), task: !!document.querySelector('[data-testid="independent-task"]'), kids: kids.length };
  });
  check('M6-D5: «Dars» (title + lecture) first, then «Materiallar», then «Mashq»', layout.dars < layout.materials && layout.materials < layout.mashq && layout.h1.includes('Klimatogramma'), JSON.stringify({ d: Math.round(layout.dars), m: Math.round(layout.materials), q: Math.round(layout.mashq) }));
  check('M6-D5: R-M6-01 follows the climatogram paragraph, R-M6-02 follows the annual-sum paragraph; worked example and own task present',
    layout.afterR01.startsWith('Klimatogramma') && layout.afterR02.startsWith('Yillik yog') && layout.example && layout.task, `${layout.afterR01} | ${layout.afterR02}`);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: join(OUT, '2-lekciya-1440.png') });
  await p.evaluate(() => document.querySelector('[data-testid="worked-example"]').scrollIntoView({ block: 'center' }));
  await p.evaluate(() => document.querySelector('[data-testid="independent-task"] details').setAttribute('open', ''));
  await sleep(300);
  await p.evaluate(() => document.getElementById('R-M6-01').scrollIntoView());
  await p.screenshot({ path: join(OUT, '3-material-primer-1440.png'), fullPage: false });
  await p.evaluate(() => document.querySelector('[data-testid="worked-example"]').scrollIntoView());
  await p.screenshot({ path: join(OUT, '3b-primer-1440.png'), fullPage: false });

  // ── 4. Materials: every local link answers 200; no teacher or exam material on any lesson
  let links = 0, dead = [];
  for (const l of COURSE.lessons) for (const m of l.materials) {
    if (!m.href || m.href.startsWith('http')) continue;
    links++;
    const r = await fetch(BASE + m.href);
    if (r.status !== 200) dead.push(`${l.sourceId}:${m.href}`);
  }
  check('materials: every local figure/data link answers 200', dead.length === 0, `${links} links${dead.length ? ', dead: ' + dead.join(',') : ''}`);
  const leaks = await p.evaluate(() => /RM-[ABC]-\d|Oqituvchi|o‘qituvchi kaliti|question_keys/i.test(document.body.innerText));
  check('no exam items or teacher keys on the learner page', !leaks);

  // ── 5. Practice: all M6 lessons graded on the server; others say "under review"
  let practiceOk = 0;
  for (const l of COURSE.lessons.filter((x) => x.practice.status === 'server')) {
    await openFromToc(p, l);
    await p.waitForSelector('[data-testid="practice-start"]', { timeout: 20000 });
    await p.click('[data-testid="practice-start"]');
    const n = l.practice.questionCount;
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => document.querySelectorAll('nav[aria-label="Savollar"] button')[k].click(), i);
      await sleep(40);
      await p.click('[role="radiogroup"] button[data-option="A"]');
    }
    await p.click('[data-testid="practice-submit"]');
    await p.waitForSelector('[data-testid="practice-result"]', { timeout: 30000 });
    const row = sql(`select count(*), count(total_score) from public.exam_attempts where user_id='${uid}' and exam_id_text='${l.practice.examIdText}'`);
    if (row === '1|1') practiceOk++;
  }
  const reviewShown = await (async () => {
    const l = COURSE.lessons.find((x) => x.sourceId === 'M1-D1');
    await openFromToc(p, l);
    return p.evaluate(() => !!document.querySelector('[data-testid="practice-review"]') && !document.querySelector('[data-testid="practice-start"]'));
  })();
  check('practice: every M6 lesson graded by the server (one attempt each); M1-D1 shows "tekshiruvda" without a start button',
    practiceOk === 5 && reviewShown, `${practiceOk}/5 graded`);

  // ── 6. Reading continues while a draft is pending
  const m6d4 = COURSE.lessons.find((l) => l.sourceId === 'M6-D4');
  const fresh = await newProfile();
  await signIn(fresh.page, U.email, U.password, '/kurs/geografiya');
  await openFromToc(fresh.page, m6d4);
  await fresh.page.waitForSelector('[data-testid="practice-result"], [data-testid="practice-start"]', { timeout: 20000 });
  const hasRetake = await fresh.page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.textContent.includes('Qayta topshirish')));
  if (hasRetake) await fresh.page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Qayta topshirish')).click());
  else await fresh.page.click('[data-testid="practice-start"]');
  await fresh.page.click('[role="radiogroup"] button[data-option="B"]');
  await fresh.page.click('[data-testid="next-lesson"]');
  await fresh.page.waitForSelector('[data-testid="c-lesson"][data-lesson="C-M6-D5"]', { timeout: 20000 });
  const nextText = await fresh.page.evaluate(() => document.querySelector('[data-testid="lesson-body"]').textContent.length);
  await openFromToc(fresh.page, m6d4);
  await fresh.page.waitForSelector('[data-testid="practice-answered"]', { timeout: 20000 });
  const kept = await fresh.page.evaluate(() => document.querySelector('[data-testid="practice-answered"]').textContent.trim());
  check('a pending practice draft does not block the next lesson; the draft is still there on return', nextText > 1000 && kept.startsWith('1 /'), `next lesson text ${nextText} chars; draft ${kept}`);
  await fresh.close();
  await s1.close();

  // ── 7. Phone 390: graph, table, captions, worked example readable
  const ph = await newProfile(390, 844);
  await signIn(ph.page, U.email, U.password, '/kurs/geografiya/dars/C-M6-D5');
  await ph.page.waitForSelector('[data-testid="svg-R-M6-01"]', { timeout: 20000 });
  const svg = await svgMetrics(ph.page, ['R-M6-01', 'R-M6-02']);
  const phone = await ph.page.evaluate(() => {
    const px = (el) => parseFloat(getComputedStyle(el).fontSize);
    const table = document.querySelector('[data-testid="climate-table"]');
    const cells = [...table.querySelectorAll('td, th')];
    const wrap = table.parentElement;
    const cap = document.querySelector('#R-M6-01 figcaption p');
    const ex = document.querySelector('[data-testid="worked-example"] li') ?? document.querySelector('[data-testid="worked-example"] p:last-child');
    return { tableMinPx: Math.min(...cells.map(px)), tableFits: table.scrollWidth <= wrap.clientWidth + 1, captionPx: px(cap), examplePx: px(ex),
      pngHidden: document.querySelector('#R-M6-01 img').offsetParent === null, scrollW: document.documentElement.scrollWidth };
  });
  check('390 px: R-M6-01/02 as SVG, labels >= 12 px, inside, no overlaps',
    Object.values(svg).every((m) => m.visible && m.minPx >= 12 && m.overlaps === 0 && m.outside === 0) && phone.pngHidden, JSON.stringify(svg));
  check('390 px: table cells >= 12 px and fit, caption >= 12 px, worked example >= 14 px, no horizontal scroll',
    phone.tableMinPx >= 12 && phone.tableFits && phone.captionPx >= 12 && phone.examplePx >= 14 && phone.scrollW <= 390, JSON.stringify(phone));
  await ph.page.evaluate(() => document.getElementById('R-M6-01').scrollIntoView());
  await ph.page.screenshot({ path: join(OUT, '4-grafik-390.png') });
  await ph.page.evaluate(() => document.querySelector('[data-testid="worked-example"]').scrollIntoView());
  await ph.page.screenshot({ path: join(OUT, '5-primer-390.png') });
  await ph.page.evaluate(() => document.querySelector('[data-testid="climate-table"]').scrollIntoView());
  await ph.page.screenshot({ path: join(OUT, '6-tablica-390.png') });
  await ph.close();

  // ── 8. Earlier results stay with the version they were taken on
  const old = await newProfile();
  await signIn(old.page, OLD.email, OLD.password, '/kurs/geografiya/dars/M6-D5');
  await old.page.waitForSelector('[data-testid="c-lesson"][data-lesson="C-M6-D5"]', { timeout: 20000 });
  await old.page.waitForSelector('[data-testid="practice-result"]', { timeout: 20000 });
  const oldScore = await old.page.evaluate(() => document.querySelector('[data-testid="practice-score"]').textContent);
  await old.page.goto(`${BASE}/kurs/geografiya/dars/M6-D1`, { waitUntil: 'networkidle2' });
  const aLesson = await old.page.evaluate(() => ({ c: !!document.querySelector('[data-testid="c-lesson"]'), archive: document.body.textContent.includes('A paketining avvalgi versiyasi') }));
  check('old pilot link /dars/M6-D5 opens C-M6-D5 with the earlier server result; bare /dars/M6-D1 stays the A lesson (archive note)',
    oldScore === '12/15' && !aLesson.c && aLesson.archive, `score ${oldScore}; ${JSON.stringify(aLesson)}`);
  await old.close();

  const published = sql(`select is_published from public.courses where id='${GEO}'`);
  const api = requests.filter((u) => /\/(auth|rest|functions)\/v1\//.test(u));
  check('course still unpublished in DB; every Supabase call local; zero cloud requests', published === 'f' && api.every((u) => u.startsWith(ENV.url)) && cloudHits.length === 0, `${api.length} local, ${cloudHits.length} cloud`);

  writeFileSync(join(OUT, 'results.json'), JSON.stringify({ run: RUN, user: U.email, results }, null, 1));
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => { console.error('E2E crashed:', err); process.exit(2); });
