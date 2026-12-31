// Visual / readability check of the auth screens and the main platform pages.
// Usage (preview running on 4173): node scripts/verify-auth-visual.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { attachMock, createBackend, readSupabaseEnv } from './lib/supabaseMock.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './verify-auth-visual';
mkdirSync(OUT, { recursive: true });
const ENV = readSupabaseEnv();
const SEED = { email: 'ustoz@example.uz', password: 'Parol123', name: 'Nursulton Maxramov' };
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
async function open(width, dark, { signedIn = false } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width, height: width < 500 ? 844 : 900, isMobile: width < 500, hasTouch: width < 500 });
  const backend = createBackend({ seedUsers: [SEED] });
  backend.enrolled = true;
  await attachMock(page, backend, ENV);
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), dark ? 'dark' : 'light');
  page.closeAll = () => ctx.close();
  if (signedIn) {
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
    await page.type('#login-email', SEED.email);
    await page.type('#login-password', SEED.password);
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
  }
  return page;
}
async function shot(page, file) {
  await page.evaluate(() => {
    const shell = document.querySelector('.h-dvh');
    if (!shell) return;
    shell.style.height = 'auto';
    shell.style.overflow = 'visible';
    shell.querySelectorAll('main, aside').forEach((el) => {
      el.style.overflow = 'visible';
      el.style.height = 'auto';
    });
  });
  await sleep(200);
  await page.screenshot({ path: join(OUT, file), fullPage: true });
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

/** Layout anchors used to compare login and signup side by side. */
const anchors = (page) =>
  page.evaluate(() => {
    const r = (el) => (el ? (({ left, top, width }) => ({ left: Math.round(left), top: Math.round(top), width: Math.round(width) }))(el.getBoundingClientRect()) : null);
    return {
      logo: r(document.querySelector('header a[aria-label^="Sultan’s Academy"] img')),
      title: r(document.querySelector('main h1')),
      firstInput: r(document.querySelector('main form input')),
      submit: r(document.querySelector('main form button[type="submit"]')),
    };
  });

/** WCAG contrast of an element's text (or border) against its effective background. */
const contrastOf = (page, selector, prop = 'color') =>
  page.evaluate(
    (sel, p) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => {
        const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      let bgEl = p === 'color' ? el : el.parentElement;
      let bg = [255, 255, 255];
      while (bgEl) {
        const c = parse(getComputedStyle(bgEl).backgroundColor);
        if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) {
          bg = c;
          break;
        }
        bgEl = bgEl.parentElement;
      }
      const fg = parse(getComputedStyle(el)[p === 'color' ? 'color' : 'borderTopColor']);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
    },
    selector,
    prop
  );

let DB_LESSONS = 0;
(async () => {
  {
    const r = await fetch(`${ENV.url}/rest/v1/modules?course_id=eq.0a7e57a7-0000-4000-8000-000000000001&select=lessons(id)`, {
      headers: { apikey: ENV.anon, Authorization: `Bearer ${ENV.anon}` },
    });
    DB_LESSONS = (await r.json()).reduce((n, m) => n + m.lessons.length, 0);
    console.log(`DB lessons (informatika): ${DB_LESSONS}`);
  }
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 60000, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

  // Auth screens: 390 / 768 / 1440 × light / dark, plus side-by-side anchors.
  for (const dark of [false, true]) {
    for (const width of [390, 768, 1440]) {
      const pos = {};
      for (const page of ['login', 'signup']) {
        const p = await open(width, dark);
        await p.goto(`${BASE}/${page}`, { waitUntil: 'networkidle2' });
        await p.waitForSelector('main form');
        await sleep(400);
        pos[page] = await anchors(p);
        check(`${page} @${width} ${dark ? 'dark' : 'light'}: no horizontal overflow`, await noOverflow(p));
        await shot(p, `${page}-${width}-${dark ? 'dark' : 'light'}.png`);
        if (page === 'login') {
          const idleBorder = await contrastOf(p, '#login-password', 'border');
          check(`login @${width} ${dark ? 'dark' : 'light'}: empty field border ≥3:1`, idleBorder >= 3, String(idleBorder));
          // Errors and links must stay readable: submit empty, then measure.
          await p.click('main form button[type="submit"]');
          await sleep(250);
          const cr = {
            error: await contrastOf(p, '#login-email-error'),
            link: await contrastOf(p, 'main a[href*="forgot-password"]'),
            label: await contrastOf(p, 'label[for="login-email"]'),
            inputBorder: await contrastOf(p, '#login-password', 'border'),
          };
          check(
            `login @${width} ${dark ? 'dark' : 'light'}: error ≥4.5, link ≥4.5, label ≥4.5, field border ≥3`,
            cr.error >= 4.5 && cr.link >= 4.5 && cr.label >= 4.5 && cr.inputBorder >= 3,
            JSON.stringify(cr)
          );
          await shot(p, `login-errors-${width}-${dark ? 'dark' : 'light'}.png`);
        }
        await p.closeAll();
      }
      const same = (k, keys) => keys.every((key) => pos.login[k]?.[key] === pos.signup[k]?.[key]);
      check(
        `login vs signup @${width} ${dark ? 'dark' : 'light'}: logo, title, first field and width identical`,
        same('logo', ['left', 'top']) && same('title', ['left', 'top']) && same('firstInput', ['left', 'top', 'width']),
        `title ${JSON.stringify(pos.login.title)} / ${JSON.stringify(pos.signup.title)}; field ${JSON.stringify(pos.login.firstInput)} / ${JSON.stringify(pos.signup.firstInput)}`
      );
      if (width === 768) {
        const col = pos.login.firstInput;
        check('768: form reflows to one column (no illustration), centred at ≤420px', col.width <= 420 && Math.abs(col.left + col.width / 2 - 384) <= 2, JSON.stringify(col));
      }
      if (width === 1440) {
        check('1440: form column is 400–440px wide', pos.login.firstInput.width >= 400 && pos.login.firstInput.width <= 440, String(pos.login.firstInput.width));
      }
    }
  }

  // Platform pages in the shared system (signed in, light + one dark).
  const pages = [
    ['landing', '/', false, 'Kurslar katalogi'],
    ['catalog', '/courses', true, 'ta dars'],
    ['pricing', '/pricing', false, 'Pro'],
    ['cabinet', '/dashboard', true, 'dars yakunlandi'],
    ['course-home', '/kurs/attestatsiya', true, 'Haftalik maqsad'],
    ['natija', '/kurs/attestatsiya/natija', true, 'Yutuqlar'],
    ['certificates', '/certificates', true, 'sertifikat berilmaydi'],
    ['topic-tests', '/kurs/attestatsiya/testlar', true, 'Boshlash'],
  ];
  for (const [name, path, signedIn, ready] of pages) {
    for (const [width, dark] of [[1440, false], [390, false], [1440, true]]) {
      const p = await open(width, dark, { signedIn });
      await p.goto(BASE + path, { waitUntil: 'networkidle2' });
      await p.waitForFunction((t) => document.body.textContent.includes(t), { timeout: 20000 }, ready);
      await sleep(600);
      check(`${name} @${width} ${dark ? 'dark' : 'light'}: no horizontal overflow`, await noOverflow(p));
      if (name === 'landing' && width === 1440 && !dark) {
        await p.waitForFunction((n) => document.body.textContent.includes(`${n} ta dars`), { timeout: 20000 }, DB_LESSONS).catch(() => {});
        const t = await p.evaluate(() => document.body.textContent);
        check(`landing: informatika shows "${DB_LESSONS} ta dars" from the DB and no "50+"`, t.includes(`${DB_LESSONS} ta dars va amaliy testlar`) && t.includes(`${DB_LESSONS} ta dars</span>`.replace('</span>', '')) && !t.includes('50+'));
      }
      await shot(p, `page-${name}-${width}-${dark ? 'dark' : 'light'}.png`);
      await p.closeAll();
    }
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
