// End-to-end check of the five redesigned learning pages.
// Usage: npx vite build && npx vite preview --port 4173 &  node scripts/verify-learning-redesign.mjs [outDir]
// Personal data (enrollments, progress, XP, diagnostics, AI Mentor) is mocked;
// public course structure (courses, modules, lessons) comes from the real DB.
import puppeteer from 'puppeteer-core';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './verify-shots';
mkdirSync(OUT, { recursive: true });

const env = Object.fromEntries(
  readFileSync('.env', 'utf8').split('\n').filter((l) => /^VITE_SUPABASE_/.test(l)).map((l) => l.split('=').map((s) => s.trim().replace(/^["']|["']$/g, '')))
);
const SUPA = env.VITE_SUPABASE_URL;
const ANON = env.VITE_SUPABASE_ANON_KEY;
const INFO_ID = '0a7e57a7-0000-4000-8000-000000000001';
const GEO_ID = '0c7e57a7-0000-4000-8000-000000000003';
const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'ustoz@example.uz', user_metadata: { full_name: 'Nursulton Maxramov' } };

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};

// Real lesson route ids in course order (content "[mock:l1_1]" → "l1_1").
async function lessonRouteIds() {
  const r = await fetch(`${SUPA}/rest/v1/modules?course_id=eq.${INFO_ID}&select=order_index,lessons(id,order_index,content)&order=order_index`, {
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}` },
  });
  const mods = await r.json();
  return mods.flatMap((m) =>
    [...m.lessons].sort((a, b) => a.order_index - b.order_index).map((l) => l.content?.match(/^\[mock:([^\]]+)\]$/)?.[1] ?? l.id)
  );
}

const course = (id, slug, title) => ({ id, slug, title, description: null, cover_url: null, price: 0, is_published: true });

function scenario({ courses = 1, completed = [], diagnostic = false, tier = 'free', mentor = 'ok', xp = 50 } = {}) {
  const enrolled = [course(INFO_ID, 'attestatsiya', "Informatika o'qituvchilari attestatsiyasi"), course(GEO_ID, 'geografiya', 'Geografiya attestatsiyasi')].slice(0, courses);
  return { enrolled, completed, diagnostic, tier, mentor, xp };
}

function json(req, body, status = 200) {
  return req.respond({
    status,
    contentType: 'application/json',
    headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' },
    body: JSON.stringify(body),
  });
}

async function handleSupabase(req, s, mentorLog) {
  const url = new URL(req.url());
  const path = url.pathname;
  const single = (req.headers()['accept'] || '').includes('vnd.pgrst.object');
  const one = (rows) => (single ? rows[0] ?? null : rows);
  if (req.method() === 'OPTIONS') return json(req, {});
  if (path.startsWith('/auth/v1/user')) return json(req, USER);
  if (path.startsWith('/auth/v1/')) return json(req, {});
  if (path.startsWith('/functions/v1/daily-recommendation')) {
    mentorLog.push(Date.now());
    await new Promise((r) => setTimeout(r, 1200));
    if (s.mentor === 'error') return json(req, { error: 'boom' }, 500);
    return json(req, { recommendation: 'Bugun «Pedagogika: taʼlim metodlari» modulini takrorlang va mavzu testini ishlang.', action_links: [{ label: 'Mavzu testlari', href: '/kurs/attestatsiya/testlar' }] });
  }
  const table = path.replace('/rest/v1/', '');
  switch (table) {
    case 'enrollments':
      if (req.method() !== 'GET') return json(req, one([{ user_id: USER.id, course_id: INFO_ID, enrolled_at: '2026-11-01T00:00:00Z', goal_score: 80, diagnostic_completed: s.diagnostic, onboarding_completed: true }]));
      if (url.searchParams.get('select')?.includes('courses(')) {
        return json(req, s.enrolled.map((c) => ({ enrolled_at: '2026-11-01T00:00:00Z', tier: 'free', diagnostic_completed: false, courses: c })));
      }
      if (url.searchParams.get('course_id')) {
        return json(req, one(s.enrolled.length ? [{ user_id: USER.id, course_id: INFO_ID, enrolled_at: '2026-11-01T00:00:00Z', goal_score: 80, diagnostic_completed: s.diagnostic, onboarding_completed: true }] : []));
      }
      return json(req, s.enrolled.map((c) => ({ course_id: c.id })));
    case 'progress':
      return json(req, s.completed.map((id) => ({ lesson_id: id, step_id: null, completed: true, completed_at: new Date().toISOString() })));
    case 'profiles':
      return json(req, one([{ xp: s.xp, level: 1, streak_days: 1, last_active_date: null, subscription_tier: s.tier }]));
    case 'xp_events':
      return json(req, one([{ id: 'e1', user_id: USER.id, event_type: 'diagnostic_complete', xp_amount: 50, metadata: null, created_at: new Date(Date.now() - 3600e3).toISOString() }]));
    case 'diagnostic_attempts':
      return json(req, one(s.diagnostic ? [{ id: 'd1', user_id: USER.id, course_id: INFO_ID, total_score: 64, finished_at: '2026-11-19T10:00:00Z', results_by_domain: { pedagogika: { correct: 8, total: 10, percentage: 80 }, informatika_asoslari: { correct: 3, total: 10, percentage: 30 } }, recommendations: '' }] : []));
    case 'campaigns':
      return json(req, one([]));
    default:
      if (req.method() === 'GET') {
        // Public catalog/structure → real DB with the anon key.
        return req.continue({ headers: { ...req.headers(), authorization: `Bearer ${ANON}`, apikey: ANON } });
      }
      return json(req, one([]));
  }
}

async function openPage(browser, s, { width = 1440, height = 900, dark = false } = {}) {
  // Isolated context: no localStorage carried over between scenarios.
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const closePage = page.close.bind(page);
  page.close = async () => {
    await closePage();
    await context.close();
  };
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width < 500, hasTouch: width < 500 });
  const mentorLog = [];
  page.mentorLog = mentorLog;
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    if (req.url().startsWith(SUPA)) handleSupabase(req, s, mentorLog).catch(() => req.abort());
    else if (/google|yandex|mc\.|vercel-insights|_vercel/.test(req.url())) req.respond({ status: 204, body: '' });
    else req.continue();
  });
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  await page.evaluateOnNewDocument(
    (user, isDark) => {
      localStorage.setItem('sb-posajcqpwnzhdxhqvbic-auth-token', JSON.stringify({ access_token: 'mock', refresh_token: 'mock', expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user }));
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    },
    USER,
    dark
  );
  return page;
}

const settle = (page, ms = 600) => new Promise((r) => setTimeout(r, ms));
async function go(page, path, waitText) {
  await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 30000 });
  if (waitText) await page.waitForFunction((t) => document.body.textContent.includes(t), { timeout: 15000 }, waitText);
  await settle(page);
}
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
// textContent: CSS text-transform (uppercase labels) must not affect matching.
const text = (page) => page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));

// Course pages scroll inside <main>; grow the viewport so the capture is complete.
async function fullShot(page, file) {
  // Unlock the viewport-locked course shell so the whole page is captured.
  await page.evaluate(() => {
    const shell = document.querySelector('.h-dvh');
    if (!shell) return;
    shell.style.height = 'auto';
    shell.style.overflow = 'visible';
    shell.querySelectorAll('main, aside').forEach((el) => (el.style.overflow = 'visible'));
    shell.querySelectorAll('aside').forEach((el) => (el.style.height = 'auto'));
  });
  const h = await page.evaluate(() => {
    const main = document.querySelector('main');
    const inner = main && main.scrollHeight > main.clientHeight ? main.scrollHeight + main.getBoundingClientRect().top : 0;
    return Math.max(inner, document.documentElement.scrollHeight);
  });
  const vp = page.viewport();
  await page.setViewport({ ...vp, height: Math.min(Math.ceil(h), 6000) });
  await settle(page, 300);
  await page.screenshot({ path: file, fullPage: true });
  await page.setViewport(vp);
}
async function clickText(page, selector, label) {
  const handles = await page.$$(selector);
  for (const h of handles) {
    const t = await h.evaluate((el) => el.textContent.trim());
    const visible = await h.evaluate((el) => !!(el.offsetWidth || el.offsetHeight));
    if (visible && t.includes(label)) {
      await h.click();
      return true;
    }
  }
  return false;
}

const PAGES = [
  ['01-mening-kurslarim', '/dashboard', 'dars yakunlandi'],
  ['02-kurslar-katalogi', '/courses', 'Rejadagi kurslar'],
  ['03-sertifikatlar', '/certificates', 'sertifikat berilmaydi'],
  ['04-kurs-bosh-sahifa', '/kurs/attestatsiya', 'Haftalik maqsad'],
  ['05-natija-va-tahlil', '/kurs/attestatsiya/natija', 'Hozircha tahlil uchun maʼlumot'],
];

(async () => {
  const lessons = await lessonRouteIds();
  console.log(`Real course structure: ${lessons.length} lessons`);
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 45000, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const progressed = scenario({ completed: lessons.slice(0, 3), diagnostic: true, tier: 'pro' });

  // ── Screenshots: 5 pages × 3 widths × 2 themes; every page checked for horizontal overflow.
  // PHASE=checks skips this pass, PHASE=shots runs only this pass.
  const PHASE = process.env.PHASE || 'all';
  for (const dark of PHASE === 'checks' ? [] : [false, true]) {
    for (const width of [390, 768, 1440]) {
      for (const [name, path, wait] of PAGES) {
        const page = await openPage(browser, name === '05-natija-va-tahlil' ? scenario() : progressed, { width, height: width < 500 ? 844 : 900, dark });
        await go(page, path, wait);
        await settle(page, 900);
        const file = join(OUT, `${name}-${width}-${dark ? 'dark' : 'light'}.png`);
        await fullShot(page, file);
        check(`${name} @${width} ${dark ? 'dark' : 'light'}: no horizontal overflow`, await noOverflow(page));
        const clippedControls = await page.$$eval('header a, header button', (els) =>
          els.filter((e) => e.offsetWidth && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map((e) => e.getAttribute('aria-label') || e.textContent.trim())
        );
        check(`${name} @${width} ${dark ? 'dark' : 'light'}: all header controls inside viewport`, clippedControls.length === 0, clippedControls.join(', '));
        await page.close();
      }
    }
  }

  if (PHASE === 'shots') {
    await browser.close();
    const failedShots = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failedShots.length}/${results.length} checks passed`);
    process.exit(failedShots.length ? 1 : 0);
  }

  // ── Cabinet: zero / one / several courses
  for (const n of [0, 1, 2]) {
    const page = await openPage(browser, scenario({ courses: n, completed: n ? lessons.slice(0, 3) : [] }));
    await go(page, '/dashboard', n ? 'dars yakunlandi' : 'Hali kursga yozilmagansiz');
    await settle(page, 800);
    const t = await text(page);
    const cards = await page.$$eval('article', (els) => els.length);
    if (n === 0) check('cabinet, 0 courses: empty state + catalog CTA', t.includes('Hali kursga yozilmagansiz') && t.includes('Kurslar katalogiga oʻtish'));
    else check(`cabinet, ${n} course(s): ${n} card(s), real lesson total`, cards === n && t.includes(`/ ${lessons.length} dars yakunlandi`), `cards=${cards}`);
    if (n === 1) {
      check('cabinet card: continue → next lesson, diagnostics, results', t.includes('Davom ettirish') && t.includes('Diagnostika') && t.includes('Natijalar'));
      const href = await page.$eval('article a[href*="/dars/"]', (a) => a.getAttribute('href'));
      check('cabinet continue link points to the next lesson', href.endsWith(`/dars/${lessons[3]}`), href);
    }
    if (n === 2) check('cabinet, 2 courses: per-course breakdown in summary', t.includes('Kurslar boʻyicha') || (await page.$('[aria-label="Kurslar boʻyicha"]')) !== null);
    await fullShot(page, join(OUT, `state-cabinet-${n}-courses.png`));
    await page.close();
  }

  // ── Path: catalog → course → next lesson (fresh learner)
  {
    const page = await openPage(browser, scenario());
    await go(page, '/courses', 'ta dars');
    const t = await text(page);
    check('catalog: lesson volume from DB matches course structure', t.includes(`${lessons.length} ta dars`));
    check('catalog: enrolled user sees "Davom ettirish"', t.includes('Davom ettirish'));
    await clickText(page, 'article button', 'Davom ettirish');
    await page.waitForFunction(() => location.pathname === '/kurs/attestatsiya', { timeout: 10000 });
    await page.waitForFunction(() => document.body.innerText.includes('Darsni boshlash'), { timeout: 15000 });
    check('course home: next lesson shown first with "Darsni boshlash"', true);
    await clickText(page, 'main a', 'Darsni boshlash');
    await page.waitForFunction(() => location.pathname.includes('/dars/'), { timeout: 10000 });
    const p = await page.evaluate(() => location.pathname);
    check('catalog → course → next lesson opens lesson 1', p.endsWith(`/dars/${lessons[0]}`), p);
    await page.close();
  }

  // ── Search
  {
    const page = await openPage(browser, scenario());
    await go(page, '/courses', 'Rejadagi kurslar');
    await page.type('#catalog-search', 'geograf');
    await settle(page, 300);
    let t = await text(page);
    const main = await page.$eval('main', (m) => m.textContent);
    check('search "geograf": only planned Geografiya remains', main.includes('Geografiya attestatsiyasi') && !main.includes('Ona tili attestatsiyasi') && !main.includes('Ochiq kurslar'), `value=${await page.$eval('#catalog-search', (i) => i.value)}`);
    check('search state is in the URL', (await page.evaluate(() => location.search)) === '?q=geograf', await page.evaluate(() => location.search));
    await page.click('button[aria-label="Qidiruvni tozalash"]');
    await page.type('#catalog-search', 'zzz');
    await settle(page, 300);
    t = await text(page);
    check('search with no match shows "Hech narsa topilmadi"', t.includes('Hech narsa topilmadi'));
    await go(page, '/kurs/attestatsiya', 'Oʻquv modullari');
    await page.type('header input[type="text"]', 'informatika');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname === '/courses', { timeout: 10000 });
    await settle(page);
    check('topbar search hands the query to the catalog', (await page.$eval('#catalog-search', (i) => i.value)) === 'informatika');
    await page.close();
  }

  // ── XP panel
  {
    const page = await openPage(browser, scenario());
    await go(page, '/courses', 'Rejadagi kurslar');
    const btn = 'header button[aria-label*=" XP"]';
    await page.waitForSelector(btn);
    check('XP panel closed by default', (await page.$eval(btn, (b) => b.getAttribute('aria-expanded'))) === 'false' && !(await page.$('[role="dialog"][aria-label="XP va daraja"]')));
    await page.click(btn);
    check('XP panel opens from the level button', (await page.$('[role="dialog"][aria-label="XP va daraja"]')) !== null);
    await page.screenshot({ path: join(OUT, 'state-xp-panel-open.png') });
    const headerXp = await page.$eval(btn, (b) => b.textContent);
    await page.keyboard.press('Escape');
    await settle(page, 150);
    check('Escape closes XP panel and returns focus', !(await page.$('[role="dialog"][aria-label="XP va daraja"]')) && (await page.evaluate((s) => document.activeElement === document.querySelector(s), btn)));
    await page.click(btn);
    await page.mouse.click(40, 600);
    await settle(page, 150);
    check('outside click closes XP panel', !(await page.$('[role="dialog"][aria-label="XP va daraja"]')));
    await go(page, '/kurs/attestatsiya/natija', 'Natija va tahlil');
    await page.close();
    const p2 = await openPage(browser, progressed);
    await go(p2, '/kurs/attestatsiya/natija', 'Yutuqlar');
    const t = await text(p2);
    const hx = await p2.$eval(btn, (b) => b.textContent);
    await fullShot(p2, join(OUT, 'state-results-with-data-1440-light.png'));
    check('XP in header and results card is the same value', hx.includes('50 XP') && t.includes('Tajriba') && t.includes('50 XP') && headerXp.includes('50 XP'), `header="${hx.trim()}" first="${headerXp.trim()}"`);
    check('results use the DB lesson total (not the 14-lesson mock)', t.includes(`Darslar3/${lessons.length}`) && !t.includes("/14"));
    check('results show existing analysis, indicators, achievements', t.includes('Prognoz ball') && t.includes('Bilim tahlili') && t.includes('Koʻrsatkichlar') && t.includes('Birinchi qadam'));
    await p2.close();
  }

  // ── Analytics → diagnostics (no results yet)
  {
    const page = await openPage(browser, scenario());
    await go(page, '/kurs/attestatsiya/natija', 'Hozircha tahlil uchun maʼlumot yoʻq');
    const primaryLabel = await page.$eval('main a.bg-cta', (a) => a.textContent.trim());
    check('no results: primary action is "Diagnostikani boshlash"', primaryLabel.startsWith('Diagnostikani boshlash'), primaryLabel);
    check('no results: secondary "Mavzu testlari" present', (await text(page)).includes('Mavzu testlari'));
    await page.click('main a.bg-cta');
    await page.waitForFunction(() => location.pathname.endsWith('/diagnostika'), { timeout: 10000 });
    check('analytics → diagnostics navigates to /kurs/attestatsiya/diagnostika', true);
    await page.close();
  }

  // ── Locked module, AI Mentor states
  {
    const page = await openPage(browser, { ...scenario({ tier: 'pro' }) });
    await go(page, '/kurs/attestatsiya', 'Oʻquv modullari');
    const sawLoading = await page.evaluate(() => document.body.innerText.includes('Tavsiya tayyorlanmoqda'));
    await page.waitForFunction(() => document.body.innerText.includes('Pedagogika: taʼlim metodlari» modulini'), { timeout: 20000 });
    check('AI Mentor: loader only during the request, then the recommendation', page.mentorLog.length >= 1 && !(await text(page)).includes('Tavsiya tayyorlanmoqda'), `loaderSeen=${sawLoading}`);
    const locked = await page.$('aside button[aria-disabled="true"]');
    check('sidebar marks locked modules aria-disabled', !!locked);
    await locked.click();
    await settle(page, 200);
    check('clicking a locked module explains why it is closed', (await text(page)).includes('oldingi modul darslari yakunlangach ochiladi'));
    await page.screenshot({ path: join(OUT, 'state-locked-module-hint.png') });
    await page.close();

    const errPage = await openPage(browser, scenario({ tier: 'pro', mentor: 'error' }));
    await go(errPage, '/kurs/attestatsiya', 'Oʻquv modullari');
    await errPage.waitForFunction(() => document.body.innerText.includes('Qayta urinish'), { timeout: 20000 });
    check('AI Mentor error state is explained with a retry', !(await text(errPage)).includes('Tavsiya tayyorlanmoqda'));
    await errPage.screenshot({ path: join(OUT, 'state-mentor-error.png') });
    await errPage.close();
  }

  // ── Certificates → catalog
  {
    const page = await openPage(browser, scenario());
    await go(page, '/certificates', 'sertifikat berilmaydi');
    await clickText(page, 'main a', 'Kurslarga oʻtish');
    await page.waitForFunction(() => location.pathname === '/courses', { timeout: 10000 });
    check('certificates → "Kurslarga oʻtish" opens the catalog', true);
    await page.close();
  }

  // ── Phone: drawer, wrapping, primary action reachable
  {
    const page = await openPage(browser, scenario(), { width: 390, height: 844 });
    await go(page, '/kurs/attestatsiya', 'Oʻquv modullari');
    check('phone: sidebar hidden until the menu button', !(await page.$eval('aside', (a) => !!a.offsetWidth)));
    await page.click('button[aria-controls="course-drawer"]');
    await page.waitForSelector('#course-drawer');
    check('phone: menu button opens the course menu (dialog rendered)', (await page.$('#course-drawer[role="dialog"]')) !== null);
    await page.screenshot({ path: join(OUT, 'state-phone-drawer-open.png') });
    const wrap = await page.$$eval('#course-drawer .na-wrap', (els) => ({
      wrapped: els.some((e) => e.getBoundingClientRect().height > 24),
      clipped: els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent),
    }));
    check('phone: long Uzbek names wrap and none are clipped', wrap.wrapped && wrap.clipped.length === 0, JSON.stringify(wrap.clipped));
    let staysInside = true;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      staysInside = staysInside && (await page.evaluate(() => !!document.activeElement?.closest('#course-drawer')));
    }
    await page.keyboard.down('Shift');
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    await page.keyboard.up('Shift');
    staysInside = staysInside && (await page.evaluate(() => !!document.activeElement?.closest('#course-drawer')));
    check('phone: Tab / Shift+Tab stay inside the open course menu', staysInside);
    await page.keyboard.press('Escape');
    await settle(page, 150);
    check('phone: Escape closes the course menu', !(await page.$('#course-drawer')));
    const cta = await page.$eval('main a.bg-cta', (a) => { const r = a.getBoundingClientRect(); return { left: r.left, right: r.right, w: innerWidth, top: r.top }; });
    check('phone: primary action fully within the viewport width', cta.left >= 0 && cta.right <= cta.w, JSON.stringify(cta));
    await page.close();
  }

  // ── Keyboard: reach and activate the next-lesson action, open XP panel by keyboard
  {
    const page = await openPage(browser, scenario());
    await go(page, '/kurs/attestatsiya', 'Oʻquv modullari');
    let reached = false;
    for (let i = 0; i < 60 && !reached; i++) {
      await page.keyboard.press('Tab');
      reached = await page.evaluate(() => document.activeElement?.textContent?.includes('Darsni boshlash'));
    }
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    check('keyboard: Tab reaches "Darsni boshlash" with a visible focus ring', reached && ring !== 'none', `outline=${ring}`);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname.includes('/dars/'), { timeout: 10000 });
    check('keyboard: Enter opens the next lesson', true);
    await go(page, '/courses', 'Rejadagi kurslar');
    await page.focus('header button[aria-label*=" XP"]');
    await page.keyboard.press('Enter');
    check('keyboard: Enter on level button opens XP panel', (await page.$('[role="dialog"][aria-label="XP va daraja"]')) !== null);
    await page.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(2);
});
