// Six course screens (Diagnostika, Mavzu testlari, Mock imtihonlar, Xatolar daftari,
// Mening konspektlarim, Obuna) + the running test's exit dialog.
// Usage: npx vite build && npx vite preview --port 4174 &  BASE_URL=http://127.0.0.1:4174 node scripts/verify-six-screens.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { attachMock, createBackend, readSupabaseEnv } from './lib/supabaseMock.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4174';
const OUT = process.argv[2] || './verify-six-shots';
mkdirSync(OUT, { recursive: true });
const ENV = readSupabaseEnv();
const SEED = { email: 'ustoz@example.uz', password: 'Parol123', name: 'Nursulton Maxramov' };
const C = '/kurs/attestatsiya';

// For each screen: route, text that marks it ready, the main action, and the last row.
const SCREENS = [
  { key: 'diagnostika', path: `${C}/diagnostika`, ready: 'Test tarkibi', action: 'Diagnostikani boshlash', last: 'section[aria-labelledby="diag-composition"] li:last-child' },
  { key: 'testlar', path: `${C}/testlar`, ready: 'Keyingi test', action: 'Boshlash', last: 'ul[aria-label="Modullar boʻyicha testlar"] > li:last-child' },
  { key: 'imtihon', path: `${C}/imtihon`, ready: 'Mavjud', action: 'Boshlash', last: '#mock-tabpanel li:last-child' },
  { key: 'xatolar-free', path: `${C}/xatolar`, ready: 'Pro imkoniyat', action: 'Pro tarifga oʻtish', last: 'section[aria-labelledby="notebook-pro-title"]' },
  { key: 'xatolar-pro', path: `${C}/xatolar`, ready: 'Xatolar daftari', action: 'Mavzu testlariga oʻtish', last: 'main a[href$="/imtihon"]', tier: 'pro' },
  { key: 'konspektlar', path: `${C}/konspektlar`, ready: 'Hali konspekt yoʻq', action: 'Darslarga oʻtish', last: 'section[aria-labelledby="notes-empty-title"]' },
  { key: 'obuna', path: `${C}/obuna`, ready: 'Imkoniyat', action: 'Pro tarif haqida', last: 'tfoot tr' },
];

const results = [];
const fitRows = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser;

async function signedIn({ width, height, dark = false, tier = 'free' }) {
  const backend = createBackend({ seedUsers: [SEED] });
  backend.enrolled = true;
  backend.tier = tier;
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 500, hasTouch: width < 500 });
  await attachMock(page, backend, ENV);
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), dark ? 'dark' : 'light');
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  page.closeAll = () => ctx.close();
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.type('#login-email', SEED.email);
  await page.type('#login-password', SEED.password);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
  return page;
}

async function open(page, s) {
  await page.goto(BASE + s.path, { waitUntil: 'networkidle2' });
  await page.waitForFunction((t) => document.querySelector('main')?.textContent.includes(t), { timeout: 20000 }, s.ready);
  await page.waitForFunction((t) => [...document.querySelectorAll('main a, main button')].some((b) => b.textContent.includes(t)), { timeout: 20000 }, s.action);
  await sleep(500);
}

/** Geometry of the initial state: does the action and the last row sit inside the visible area? */
const measure = (page, s) =>
  page.evaluate(({ action, last }) => {
    const main = document.querySelector('main');
    const header = document.querySelector('header');
    const btn = [...main.querySelectorAll('a, button')].find((b) => b.offsetParent && b.textContent.includes(action));
    const lastEl = main.querySelector(last);
    const vh = window.innerHeight;
    const cs = getComputedStyle(main);
    return {
      vh,
      docHeight: Math.round(header.getBoundingClientRect().height + main.scrollHeight),
      mainScroll: main.scrollHeight,
      mainClient: main.clientHeight,
      mainOverflowY: cs.overflowY,
      actionBottom: btn ? Math.round(btn.getBoundingClientRect().bottom) : null,
      lastBottom: lastEl ? Math.round(lastEl.getBoundingClientRect().bottom) : null,
      // The app shell is overflow-hidden, so also look for any visible control past the right edge.
      hOverflow:
        document.documentElement.scrollWidth > window.innerWidth + 1 ||
        main.scrollWidth > main.clientWidth + 1 ||
        [...document.querySelectorAll('header *, main *')].some((el) => el.offsetParent && el.getBoundingClientRect().right > window.innerWidth + 1),
      clipped: [...main.querySelectorAll('h1, h2, th, li, button, a')].some((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'hidden' && getComputedStyle(el).textOverflow === 'ellipsis'),
    };
  }, s);

(async () => {
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 90000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'] });

  // ── 1. 1366×768 and 1440×900 at 100%: initial state fits without scrolling
  for (const [width, height] of [[1366, 768], [1440, 900]]) {
    for (const tier of ['free', 'pro']) {
      const page = await signedIn({ width, height, tier });
      for (const s of SCREENS.filter((x) => (x.tier ?? 'free') === tier)) {
        await open(page, s);
        const m = await measure(page, s);
        const fits = m.mainScroll <= m.mainClient && m.actionBottom !== null && m.actionBottom <= m.vh && m.lastBottom !== null && m.lastBottom <= m.vh;
        fitRows.push({ screen: s.key, size: `${width}×${height}`, docHeight: m.docHeight, actionBottom: m.actionBottom, lastBottom: m.lastBottom, viewport: m.vh, scroll: fits ? 'yoʻq' : 'kerak' });
        check(`${s.key} @${width}×${height}: action + last row visible without scrolling`, fits, `doc=${m.docHeight}px, action↓${m.actionBottom}, last↓${m.lastBottom}, vh=${m.vh}`);
        check(`${s.key} @${width}×${height}: no overflow masking (main scrolls normally, no ellipsis, no h-scroll)`, m.mainOverflowY === 'auto' && !m.clipped && !m.hOverflow, `overflowY=${m.mainOverflowY}`);
        await page.screenshot({ path: join(OUT, `${s.key}-${width}x${height}-light.png`) });
      }
      await page.closeAll();
    }
  }

  // ── 2. Dark theme at 1440×900
  for (const tier of ['free', 'pro']) {
    const page = await signedIn({ width: 1440, height: 900, dark: true, tier });
    for (const s of SCREENS.filter((x) => (x.tier ?? 'free') === tier)) {
      await open(page, s);
      const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      const bg = await page.evaluate(() => getComputedStyle(document.querySelector('main')).backgroundColor);
      check(`${s.key} dark: dark theme applied`, dark && bg !== 'rgb(255, 255, 255)', bg);
      await page.screenshot({ path: join(OUT, `${s.key}-1440x900-dark.png`) });
    }
    await page.closeAll();
  }

  // ── 3. 390×844 and enlarged text: vertical scroll allowed, no horizontal scroll
  for (const [width, height, zoom] of [[390, 844, 1], [390, 844, 1.5], [1366, 768, 1.5]]) {
    for (const tier of ['free', 'pro']) {
      const page = await signedIn({ width, height, tier });
      for (const s of SCREENS.filter((x) => (x.tier ?? 'free') === tier)) {
        await open(page, s);
        if (zoom !== 1) {
          // Browser text-size setting: rem-based layout scales with the root font size.
          await page.evaluate((z) => (document.documentElement.style.fontSize = `${16 * z}px`), zoom);
          await sleep(300);
        }
        const m = await measure(page, s);
        check(`${s.key} @${width}×${height} text ${zoom * 100}%: no horizontal scroll`, !m.hOverflow && !m.clipped, `doc=${m.docHeight}px${m.mainScroll > m.mainClient ? ' (vertical scroll)' : ''}`);
        if (width === 390 && zoom === 1) {
          await page.evaluate(() => {
            const shell = document.querySelector('.h-dvh');
            shell.style.height = 'auto';
            shell.style.overflow = 'visible';
            document.querySelector('main').style.overflow = 'visible';
          });
          await page.screenshot({ path: join(OUT, `${s.key}-390-full.png`), fullPage: true });
        }
        if (s.key === 'diagnostika' && width === 390 && zoom === 1) {
          const order = await page.evaluate(() => {
            const top = (el) => el?.getBoundingClientRect().top ?? -1;
            const warn = document.querySelector('[role="note"]');
            const btn = [...document.querySelectorAll('main button')].find((b) => b.textContent.includes('Diagnostikani boshlash'));
            const comp = document.querySelector('section[aria-labelledby="diag-composition"]');
            return { warn: top(warn), btn: top(btn), comp: top(comp), gap: top(btn) - (warn?.getBoundingClientRect().bottom ?? 0) };
          });
          check('diagnostika phone: warning → start button → composition', order.warn < order.btn && order.btn < order.comp && order.gap <= 24, JSON.stringify(order));
        }
      }
      await page.closeAll();
    }
  }

  // ── 4. Keyboard: exam tabs (arrows / Home / End), pagination, focus visible
  {
    const page = await signedIn({ width: 1440, height: 900 });
    await open(page, SCREENS[2]);
    await page.focus('#mock-tab-available');
    await page.keyboard.press('ArrowRight');
    await sleep(150);
    let st = await page.evaluate(() => ({ sel: document.querySelector('[role="tab"][aria-selected="true"]')?.id, focus: document.activeElement?.id, rows: document.querySelectorAll('#mock-tabpanel li').length, label: document.querySelector('#mock-tab-locked')?.textContent }));
    check('tabs: ArrowRight selects and focuses "Yopiq"; real count in the label', st.sel === 'mock-tab-locked' && st.focus === 'mock-tab-locked' && /\(9\)/.test(st.label), JSON.stringify(st));
    check('tabs: locked list paginated (5 per page)', st.rows === 5, `rows=${st.rows}`);
    await page.screenshot({ path: join(OUT, 'imtihon-yopiq-tab-1440.png') });
    await page.evaluate(() => [...document.querySelectorAll('nav[aria-label] button')].find((b) => b.textContent.includes('Keyingi')).click());
    await sleep(150);
    st = await page.evaluate(() => ({ rows: document.querySelectorAll('#mock-tabpanel li').length, page: document.querySelector('nav[aria-label] [aria-live]')?.textContent }));
    check('tabs: page 2 shows the remaining locked variants', st.rows === 4 && /2 \/ 2/.test(st.page), JSON.stringify(st));
    await page.focus('#mock-tab-locked');
    await page.keyboard.press('Home');
    await sleep(150);
    st = await page.evaluate(() => ({ sel: document.querySelector('[role="tab"][aria-selected="true"]')?.id, rows: document.querySelectorAll('#mock-tabpanel li').length }));
    check('tabs: Home returns to "Mavjud" (default list)', st.sel === 'mock-tab-available' && st.rows === 3, JSON.stringify(st));
    await page.keyboard.press('Tab');
    const focusRing = await page.evaluate(() => getComputedStyle(document.activeElement).boxShadow !== 'none' || getComputedStyle(document.activeElement).outlineStyle !== 'none');
    check('keyboard: next control after the tabs has a visible focus style', focusRing);
    // Topic test description opens on request with the keyboard.
    await open(page, SCREENS[1]);
    const toggle = await page.$('main button[aria-expanded]');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await sleep(150);
    const expanded = await page.evaluate(() => document.querySelector('main button[aria-expanded]').getAttribute('aria-expanded'));
    check('testlar: description opens with Enter (aria-expanded=true)', expanded === 'true');
    await page.closeAll();
  }

  // ── 5. Running test: exit dialog, both outcomes
  {
    const page = await signedIn({ width: 1440, height: 900 });
    await page.goto(`${BASE}${C}/imtihon/e2`, { waitUntil: 'networkidle2' });
    await page.waitForFunction(() => document.body.textContent.includes('Imtihonni boshlash'), { timeout: 30000 });
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Imtihonni boshlash').click());
    await page.waitForSelector('[data-answer-option]', { timeout: 20000 });
    const shell = await page.evaluate(() => ({ aside: !!document.querySelector('aside'), header: !!document.querySelector('header a[aria-label*="Sultan’s Academy"]') }));
    check('test: shared header, no left panel', !shell.aside && shell.header, JSON.stringify(shell));
    await page.evaluate(() => document.querySelectorAll('[data-answer-option]')[1].click());
    await page.evaluate(() => [...document.querySelectorAll('main button')].find((b) => b.textContent.includes('Kurs bosh sahifasiga qaytish')).click());
    await page.waitForSelector('[role="dialog"][aria-labelledby="exit-dialog-title"]');
    const d = await page.evaluate(() => ({ text: document.querySelector('#exit-dialog-notes').textContent, focus: document.activeElement.textContent.trim() }));
    check('test exit dialog: says 1 answer is not graded/saved and the timer stops', /1 ta javobingiz/.test(d.text) && /Taymer toʻxtaydi/.test(d.text), d.text.slice(0, 120));
    check('test exit dialog: focus on "Qolish"', d.focus === 'Qolish', d.focus);
    await page.screenshot({ path: join(OUT, 'test-exit-dialog-1440.png') });
    await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent.trim() === 'Qolish').click());
    await sleep(200);
    const kept = await page.evaluate(() => ({ dialog: !!document.querySelector('[aria-labelledby="exit-dialog-title"]'), pressed: [...document.querySelectorAll('[data-answer-option]')].findIndex((b) => b.getAttribute('aria-pressed') === 'true'), q: document.querySelector('main section p.text-warning-amber')?.textContent }));
    check('Qolish: same question, answer B still selected', !kept.dialog && kept.pressed === 1, JSON.stringify(kept));
    await page.evaluate(() => [...document.querySelectorAll('main button')].find((b) => b.textContent.includes('Kurs bosh sahifasiga qaytish')).click());
    await page.waitForSelector('[role="dialog"][aria-labelledby="exit-dialog-title"]');
    await page.evaluate(() => [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent.trim() === 'Chiqish').click());
    await page.waitForFunction((p) => location.pathname === p, { timeout: 15000 }, C);
    check('Chiqish: lands on the current course overview, no second "test not finished" prompt', !(await page.evaluate(() => document.body.textContent.includes('Test hali tugamadi'))), await page.evaluate(() => location.pathname));
    await page.screenshot({ path: join(OUT, 'test-test-layout-after-exit-1440.png') });
    await page.closeAll();

    // Screenshot of the running test itself at 1440 and 390.
    for (const width of [1440, 390]) {
      const p2 = await signedIn({ width, height: width < 500 ? 844 : 900 });
      await p2.goto(`${BASE}${C}/imtihon/e2`, { waitUntil: 'networkidle2' });
      await p2.waitForFunction(() => document.body.textContent.includes('Imtihonni boshlash'), { timeout: 30000 });
      await p2.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Imtihonni boshlash').click());
      await p2.waitForSelector('[data-answer-option]', { timeout: 20000 });
      await p2.evaluate(() => document.querySelectorAll('[data-answer-option]')[0].click());
      const h = await p2.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      check(`test @${width}: no horizontal scroll`, !h);
      await p2.screenshot({ path: join(OUT, `test-running-${width}.png`) });
      await p2.closeAll();
    }
  }

  await browser.close();
  writeFileSync(join(OUT, 'fit-report.json'), JSON.stringify(fitRows, null, 2));
  console.log('\nscreen | size | doc height | action bottom | last row bottom | viewport | scroll');
  for (const r of fitRows) console.log(`${r.screen} | ${r.size} | ${r.docHeight} | ${r.actionBottom} | ${r.lastBottom} | ${r.viewport} | ${r.scroll}`);
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch(async (err) => {
  console.error(err);
  await browser?.close();
  process.exit(2);
});
