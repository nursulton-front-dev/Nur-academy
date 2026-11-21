// Lesson page redesign: full-width layout without the module sidebar, compact
// step progress, two-column answers, and the "Darsdan chiqasizmi?" exit dialog.
// Usage: npx vite build && npx vite preview --port 4173 &  node scripts/verify-lesson-redesign.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { attachMock, createBackend, readSupabaseEnv } from './lib/supabaseMock.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './verify-lesson-shots';
mkdirSync(OUT, { recursive: true });
const ENV = readSupabaseEnv();
const SEED = { email: 'ustoz@example.uz', password: 'Parol123', name: 'Nursulton Maxramov' };
const COURSE = '/kurs/attestatsiya';
const FORWARD = ['Darsni boshlash', 'Tushundim, keyingi qadam', 'Koʻrdim, keyingi qadam', 'Eslab qoldim, keyingi qadam'];

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;

async function signedInPage(width, backend = createBackend({ seedUsers: [SEED] }), height = width < 500 ? 844 : 900) {
  backend.enrolled = true;
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width, height, isMobile: width < 500, hasTouch: width < 500 });
  await attachMock(page, backend, ENV);
  await page.evaluateOnNewDocument(() => localStorage.setItem('theme', 'light'));
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  page.backend = backend;
  page.closeAll = () => ctx.close();
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.type('#login-email', SEED.email);
  await page.type('#login-password', SEED.password);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
  return page;
}

async function clickText(page, selector, label) {
  const h = await page.evaluateHandle(
    (sel, l) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null && el.textContent.trim().includes(l)) || null,
    selector,
    label
  );
  const el = h.asElement();
  if (!el) throw new Error(`no ${selector} "${label}"`);
  await el.click();
}

/** Opens the first lesson from the course home and walks forward to its first quiz question. */
async function openQuizStep(page) {
  await page.goto(BASE + COURSE, { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => document.body.textContent.includes('Darsni boshlash'), { timeout: 20000 });
  await clickText(page, 'main a', 'Darsni boshlash');
  await page.waitForFunction(() => location.pathname.includes('/dars/'), { timeout: 15000 });
  await page.waitForSelector('ol[aria-label="Dars qadamlari"]', { timeout: 20000 });
  for (let i = 0; i < 8; i++) {
    if (await page.$('[role="radiogroup"]')) return true;
    const label = await page.evaluate(
      (labels) => [...document.querySelectorAll('main section button')].map((b) => b.textContent.trim()).find((t) => labels.some((l) => t.includes(l))) ?? null,
      FORWARD
    );
    if (!label) return false;
    await clickText(page, 'main section button', label);
    await sleep(400);
  }
  return !!(await page.$('[role="radiogroup"]'));
}

const layout = (page) =>
  page.evaluate(() => {
    const main = document.querySelector('main');
    // The lesson card: its edges are the visible content edges at every width.
    const r = main.querySelector('section').getBoundingClientRect();
    const opts = [...document.querySelectorAll('[data-answer-option]')].map((o) => o.getBoundingClientRect());
    const cols = new Set(opts.map((o) => Math.round(o.left))).size;
    return {
      aside: !!document.querySelector('aside'),
      menuButton: !!document.querySelector('header button[aria-controls="course-drawer"]'),
      mainLeft: Math.round(main.getBoundingClientRect().left),
      left: Math.round(r.left),
      right: Math.round(window.innerWidth - r.right),
      width: Math.round(r.width),
      vw: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1 || main.scrollWidth > main.clientWidth + 1,
      optsInside: opts.every((o) => o.left >= 0 && o.right <= window.innerWidth + 0.5),
      cols,
      buttonsInside: [...document.querySelectorAll('main button')].filter((b) => b.offsetParent).every((b) => {
        const br = b.getBoundingClientRect();
        return br.left >= 0 && br.right <= window.innerWidth + 0.5;
      }),
    };
  });

const dialog = (page) =>
  page.evaluate(() => {
    const d = document.querySelector('[role="dialog"][aria-labelledby="exit-dialog-title"]');
    return d
      ? { open: true, title: d.querySelector('h2')?.textContent ?? '', message: d.querySelector('#exit-dialog-notes')?.textContent ?? '', notes: d.querySelectorAll('#exit-dialog-notes li').length, focused: document.activeElement?.textContent?.trim() ?? '' }
      : { open: false, focused: document.activeElement?.textContent?.trim() ?? '' };
  });
const selectedOption = (page) => page.evaluate(() => [...document.querySelectorAll('[data-answer-option] input')].findIndex((i) => i.checked));

(async () => {
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 60000, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

  // ── 1. Layout at four widths (same lesson, same step)
  for (const width of [390, 768, 1440, 1920]) {
    const page = await signedInPage(width);
    const reached = await openQuizStep(page);
    check(`@${width}: walked to the first quiz question`, reached, await page.evaluate(() => location.pathname + location.search));
    const l = await layout(page);
    check(`@${width}: no module sidebar, no drawer button, no reserved left column`, !l.aside && !l.menuButton && l.mainLeft === 0, JSON.stringify({ aside: l.aside, menu: l.menuButton, mainLeft: l.mainLeft }));
    if (width >= 1024) {
      check(`@${width}: lesson centred in the window (|left − right| ≤ 2 px)`, Math.abs(l.left - l.right) <= 2, `left=${l.left} right=${l.right}`);
      check(`@${width}: container ≈ 92% of the window, max 1680 px`, l.width <= 1680 && l.width >= Math.min(1680, l.vw * 0.9) - 1, `width=${l.width} of ${l.vw}`);
    } else {
      check(`@${width}: 16 px side gutters on phone / 24 px on tablet`, l.left === (width < 640 ? 16 : 24) && l.right === l.left, `left=${l.left} right=${l.right}`);
    }
    check(`@${width}: no horizontal scroll; every answer and button fits`, !l.overflow && l.optsInside && l.buttonsInside, JSON.stringify({ overflow: l.overflow, opts: l.optsInside, buttons: l.buttonsInside }));
    check(`@${width}: answers in ${width >= 768 ? 'two columns' : 'one column'}`, l.cols === (width >= 768 ? 2 : 1), `columns=${l.cols}`);
    // Select A like the mockup, then capture.
    await page.click('[data-answer-option]');
    await sleep(250);
    const sel = await page.$eval('[data-answer-option][data-selected]', (el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, border: cs.borderTopColor };
    });
    check(`@${width}: selected answer has mint background and teal border`, sel.bg === 'rgb(227, 242, 239)' && sel.border === 'rgb(11, 110, 105)', JSON.stringify(sel));
    await page.evaluate(() => document.querySelector('main').scrollTo(0, 0));
    await page.screenshot({ path: join(OUT, `lesson-quiz-${width}.png`), fullPage: width < 500 });
    if (width === 390) {
      // Phone: capture the full scroll height of <main>.
      await page.evaluate(() => {
        const shell = document.querySelector('.h-dvh');
        shell.style.height = 'auto';
        shell.style.overflow = 'visible';
        document.querySelector('main').style.overflow = 'visible';
      });
      await page.screenshot({ path: join(OUT, 'lesson-quiz-390-full.png'), fullPage: true });
    }
    await page.closeAll();
  }

  // ── 2. Select → warning → stay → the same answer, step and scroll position
  {
    // Short window so the lesson really scrolls inside <main>.
    const page = await signedInPage(1440, undefined, 560);
    await openQuizStep(page);
    const stepBefore = await page.evaluate(() => location.search);
    await page.evaluate(() => document.querySelectorAll('[data-answer-option]')[1].click());
    await page.evaluate(() => document.querySelector('main').scrollTo(0, 160));
    const scrollBefore = await page.evaluate(() => document.querySelector('main').scrollTop);
    // DOM click: puppeteer's element.click() would scroll the button into view first.
    await page.evaluate(() => [...document.querySelectorAll('main button')].find((b) => b.textContent.includes('Kurs bosh sahifasiga qaytish')).click());
    await page.waitForSelector('[role="dialog"]');
    const d1 = await dialog(page);
    check('dialog: "Darsdan chiqasizmi?" with the unsaved-answer warning', d1.title === 'Darsdan chiqasizmi?' && d1.message.includes('Joriy javobingiz hali saqlanmagan.'), d1.message);
    check('dialog: focus starts on "Qolish"', d1.focused === 'Qolish', d1.focused);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    check('dialog: Tab stays inside the dialog', (await dialog(page)).open && ['Qolish', 'Chiqish'].includes((await dialog(page)).focused));
    await clickText(page, '[role="dialog"] button', 'Qolish');
    await sleep(200);
    const after = await page.evaluate(() => ({ search: location.search, scroll: document.querySelector('main').scrollTop }));
    check('stay: dialog closed, same answer (B) still selected', !(await dialog(page)).open && (await selectedOption(page)) === 1, `selected=${await selectedOption(page)}`);
    check('stay: same step and scroll position (scrolled > 0)', scrollBefore > 0 && after.search === stepBefore && after.scroll === scrollBefore, `${stepBefore}→${after.search}, scroll ${scrollBefore}→${after.scroll}`);

    // Escape: closes and returns focus to the back button; selection kept.
    await clickText(page, 'main button', 'Kurs bosh sahifasiga qaytish');
    await page.waitForSelector('[role="dialog"]');
    await page.keyboard.press('Escape');
    await sleep(150);
    const esc = await dialog(page);
    check('Escape: closes and focuses "Kurs bosh sahifasiga qaytish"; answer kept', !esc.open && esc.focused === 'Kurs bosh sahifasiga qaytish' && (await selectedOption(page)) === 1, esc.focused);

    // Answer A (correct in the mock) and check it → the write is confirmed.
    await page.evaluate(() => document.querySelectorAll('[data-answer-option]')[0].click());
    await clickText(page, 'main section button', 'Tekshirish');
    await page.waitForFunction(() => document.body.textContent.includes('Toʻgʻri!'), { timeout: 10000 });
    await sleep(400);
    await clickText(page, 'main button', 'Kurs bosh sahifasiga qaytish');
    await page.waitForSelector('[role="dialog"]');
    const saved = await dialog(page);
    check('after a confirmed write: "Natijangiz saqlandi."', saved.message.includes('Natijangiz saqlandi.') && page.backend.log.includes('POST lesson_quiz_answers'), saved.message);
    await clickText(page, '[role="dialog"] button', 'Qolish');
    await page.closeAll();
  }

  // ── 3. Write fails → the dialog says so (never "saqlandi")
  {
    const backend = createBackend({ seedUsers: [SEED] });
    backend.failQuizWrites = true;
    const page = await signedInPage(1440, backend);
    await openQuizStep(page);
    await page.evaluate(() => document.querySelectorAll('[data-answer-option]')[0].click());
    await clickText(page, 'main section button', 'Tekshirish');
    await page.waitForFunction(() => document.body.textContent.includes('Toʻgʻri!'), { timeout: 10000 });
    await sleep(400);
    await clickText(page, 'main button', 'Kurs bosh sahifasiga qaytish');
    await page.waitForSelector('[role="dialog"]');
    const d = await dialog(page);
    check('failed write: dialog reports the failure, not success', d.message.includes('saqlab boʻlmadi') && !d.message.includes('saqlandi.'), d.message);
    await page.closeAll();
  }

  // ── 4. Fresh lesson, nothing entered → plain question; confirm exit → the same course home
  {
    const page = await signedInPage(1440);
    await openQuizStep(page);
    await clickText(page, 'main button', 'Kurs bosh sahifasiga qaytish');
    await page.waitForSelector('[role="dialog"]');
    const d = await dialog(page);
    check('nothing entered: only the base fact (steps kept, no timer), no answer warning', d.title === 'Darsdan chiqasizmi?' && d.notes === 1 && /Bajarilgan qadamlar saqlanadi/.test(d.message) && /taymer yoʻq/.test(d.message), d.message);
    await clickText(page, '[role="dialog"] button', 'Chiqish');
    await page.waitForFunction((p) => location.pathname === p, { timeout: 15000 }, COURSE);
    check('confirm exit → the current course home', true, await page.evaluate(() => location.pathname));
    check('course home keeps its module sidebar', await page.evaluate(() => !!document.querySelector('aside')));
    await page.closeAll();
  }

  // ── 5. Screenshot: open dialog over a selected, unsaved answer (desktop) and on a phone
  for (const width of [1440, 390]) {
    const page = await signedInPage(width);
    await openQuizStep(page);
    await page.evaluate(() => document.querySelectorAll('[data-answer-option]')[0].click());
    await clickText(page, 'main button', 'Kurs bosh sahifasiga qaytish');
    await page.waitForSelector('[role="dialog"]');
    await sleep(250);
    await page.screenshot({ path: join(OUT, `lesson-exit-dialog-${width}.png`) });
    await page.closeAll();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch(async (err) => {
  console.error(err);
  await browser?.close();
  process.exit(2);
});
