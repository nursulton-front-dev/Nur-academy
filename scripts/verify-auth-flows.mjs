// End-to-end check of sign-in, sign-up, password recovery, session consistency,
// learning flow (lesson → topic test → saved result) and sign-out.
// Usage: npx vite build && npx vite preview --port 4173 &  node scripts/verify-auth-flows.mjs <outDir>
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { attachMock, createBackend, readSupabaseEnv } from './lib/supabaseMock.mjs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT = process.argv[2] || './verify-auth-shots';
mkdirSync(OUT, { recursive: true });
const ENV = readSupabaseEnv();
const SEED = { email: 'ustoz@example.uz', password: 'Parol123', name: 'Nursulton Maxramov' };
const NATIJA = '/kurs/attestatsiya/natija';

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
async function open({ width = 1440, dark = false, backend = createBackend({ seedUsers: [SEED] }) } = {}) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width, height: width < 500 ? 844 : 900, isMobile: width < 500, hasTouch: width < 500 });
  await attachMock(page, backend, ENV);
  await page.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), dark ? 'dark' : 'light');
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message));
  page.backend = backend;
  page.closeAll = () => ctx.close();
  return page;
}
const text = (page) => page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
const waitText = async (page, t, timeout = 15000) => {
  try {
    await page.waitForFunction((s) => document.body.textContent.includes(s), { timeout }, t);
  } catch (err) {
    const info = await page.evaluate(() => ({ path: location.pathname + location.search, main: (document.querySelector('main')?.textContent || '').replace(/\s+/g, ' ').slice(0, 300) }));
    console.log(`  waitText("${t}") failed at ${info.path}\n  main: ${info.main}\n  requests: ${(page.backend?.log || []).slice(-6).join(' | ')}`);
    throw err;
  }
};
const waitPath = (page, pred, timeout = 15000) => page.waitForFunction(pred, { timeout });
const path = (page) => page.evaluate(() => location.pathname + location.search);
async function go(page, p, wait) {
  await page.goto(BASE + p, { waitUntil: 'networkidle2', timeout: 30000 });
  if (wait) await waitText(page, wait);
  await sleep(300);
}
async function clickByText(page, selector, label) {
  const handle = await page.evaluateHandle(
    (sel, l) => [...document.querySelectorAll(sel)].find((el) => el.offsetParent !== null && el.textContent.trim().includes(l)) || null,
    selector,
    label
  );
  const el = handle.asElement();
  if (!el) throw new Error(`no ${selector} with "${label}"`);
  await el.click();
}
async function typeInto(page, sel, value) {
  await page.$eval(sel, (el) => {
    el.focus();
    el.select();
  });
  await page.keyboard.press('Backspace');
  await page.type(sel, value);
}
/** Header state as the visitor sees it. */
const headerState = (page) =>
  page.evaluate(() => {
    const h = document.querySelector('header');
    return {
      avatar: !!h.querySelector('button[aria-label^="Profil"]'),
      xp: !!h.querySelector('button[aria-label*=" XP"]'),
      guestLogin: [...h.querySelectorAll('a')].some((a) => a.textContent.trim() === 'Kirish'),
    };
  });

(async () => {
  browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, protocolTimeout: 60000, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

  // ── 1. Guest opens course analytics → signs in → back to the same analytics
  {
    const page = await open();
    await go(page, NATIJA, 'tizimga kiring');
    const h = await headerState(page);
    check('guest analytics: header and page both show guest mode (no avatar, no XP)', !h.avatar && !h.xp && h.guestLogin, JSON.stringify(h));
    await clickByText(page, 'main a', 'Kirish');
    await waitPath(page, () => location.pathname === '/login');
    check('analytics → Kirish keeps the return address', (await path(page)) === `/login?next=${encodeURIComponent(NATIJA)}`, await path(page));
    await clickByText(page, 'main a', 'Roʻyxatdan oʻtish');
    await waitPath(page, () => location.pathname === '/signup');
    check('login → signup keeps the return address', (await path(page)).endsWith(`next=${encodeURIComponent(NATIJA)}`));
    await clickByText(page, 'main a', 'Kirish');
    await waitPath(page, () => location.pathname === '/login');
    check('signup → login keeps the return address', (await path(page)).endsWith(`next=${encodeURIComponent(NATIJA)}`));

    // empty submit → field errors on the right fields, focus on the first one
    await page.click('button[type="submit"]');
    await sleep(150);
    const emptyErr = await page.evaluate(() => ({
      email: document.getElementById('login-email').getAttribute('aria-invalid'),
      password: document.getElementById('login-password').getAttribute('aria-invalid'),
      focused: document.activeElement?.id,
      described: document.getElementById('login-email').getAttribute('aria-describedby'),
    }));
    check('login: empty submit marks both fields and focuses email', emptyErr.email === 'true' && emptyErr.password === 'true' && emptyErr.focused === 'login-email' && emptyErr.described === 'login-email-error', JSON.stringify(emptyErr));
    await page.type('#login-email', 'ustoz@pochta');
    await page.type('#login-password', 'x');
    await page.click('button[type="submit"]');
    await sleep(150);
    check('login: malformed email gets an email-field error', (await text(page)).includes('Elektron pochta manzili notoʻgʻri'));
    await typeInto(page, '#login-email', SEED.email);
    await typeInto(page, '#login-password', 'notog‘ri');
    await page.click('button[type="submit"]');
    await waitText(page, 'Elektron pochta yoki parol notoʻgʻri');
    check('login: wrong password shows a form error (role=alert)', !!(await page.$('[role="alert"]')));
    await page.screenshot({ path: join(OUT, 'login-error-1440-light.png') });

    // keyboard: autocomplete attributes + submit by Enter, double submit sends one request
    const ac = await page.evaluate(() => [document.getElementById('login-email').autocomplete, document.getElementById('login-password').autocomplete]);
    check('login: autocomplete is email / current-password', ac[0] === 'email' && ac[1] === 'current-password', ac.join(','));
    await typeInto(page, '#login-password', SEED.password);
    const before = page.backend.log.filter((l) => l.startsWith('POST /token?grant_type=password')).length;
    await page.focus('#login-password');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.waitForFunction((p) => location.pathname === p, { timeout: 15000 }, NATIJA);
    const sent = page.backend.log.filter((l) => l.startsWith('POST /token?grant_type=password')).length - before;
    check('login by Enter → back on the same course analytics', true, await path(page));
    check('sign-in still accepts an existing 8-character password (old rule)', SEED.password.length === 8);
    check('double submit sends one sign-in request', sent === 1, `requests=${sent}`);
    await waitText(page, 'Hozircha tahlil uchun maʼlumot yoʻq');
    const h2 = await headerState(page);
    check('signed in: header shows avatar + XP and the page shows the no-results state', h2.avatar && h2.xp && !h2.guestLogin);
    await page.screenshot({ path: join(OUT, 'natija-after-login-1440.png'), fullPage: true });
    await page.closeAll();
  }

  // ── 2. New learner registers → lands where they started
  {
    const page = await open();
    await go(page, '/courses', 'Kirish va boshlash');
    await clickByText(page, 'main button', 'Kirish va boshlash');
    await waitPath(page, () => location.pathname === '/login');
    const loginPath = await path(page);
    await clickByText(page, 'main a', 'Roʻyxatdan oʻtish');
    await waitPath(page, () => location.pathname === '/signup');
    const ruleBefore = await page.$eval('#signup-password-hint', (el) => el.textContent);
    check('signup: the 15-character rule is shown before typing (linked to the field)', ruleBefore.includes('Kamida 15 ta belgi') && (await page.$eval('#signup-password', (i) => i.getAttribute('aria-describedby'))) === 'signup-password-hint', ruleBefore);
    await page.type('#signup-name', 'Dilnoza Karimova');
    await page.type('#signup-email', SEED.email);
    await page.type('#signup-password', 'qisqaparol2026');
    await page.type('#signup-confirm', 'qisqaparol2027');
    await page.click('button[type="submit"]');
    await sleep(200);
    const errs = await page.evaluate(() => ['signup-password', 'signup-confirm'].map((id) => document.getElementById(id).getAttribute('aria-invalid')));
    check('signup: 14-character password and mismatch are flagged on their fields', errs[0] === 'true' && errs[1] === 'true' && (await text(page)).includes('kamida 15 ta'));
    await page.screenshot({ path: join(OUT, 'signup-errors-390-check.png') });
    await typeInto(page, '#signup-password', 'Yangi parol 2026!');
    await typeInto(page, '#signup-confirm', 'Yangi parol 2026!');
    await page.click('button[type="submit"]');
    await waitText(page, 'Hisob yaratilmadi');
    const taken = await page.evaluate(() => ({
      alert: document.querySelector('[role="alert"]')?.textContent ?? '',
      emailInvalid: document.getElementById('signup-email').getAttribute('aria-invalid'),
      links: [...document.querySelectorAll('[role="alert"] a')].map((a) => a.textContent.trim()),
    }));
    check(
      'signup: existing email → no "already registered" wording; offers Tizimga kirish / Parolni tiklash',
      !/allaqachon|roʻyxatdan oʻtgan.*bor/i.test(taken.alert) && taken.emailInvalid !== 'true' && taken.links.includes('Tizimga kirish') && taken.links.includes('Parolni tiklash'),
      JSON.stringify(taken)
    );
    await page.screenshot({ path: join(OUT, 'signup-existing-email-1440.png') });
    await typeInto(page, '#signup-email', 'dilnoza@example.uz');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => location.pathname === '/kurs/attestatsiya', { timeout: 15000 });
    check('new learner signs up from the catalog and lands in the course', true, `${loginPath} → ${await path(page)}`);
    await waitText(page, 'Darsni boshlash');
    check('course home greets the new learner with "Darsni boshlash"', true);
    await page.closeAll();
  }

  // ── 3. Password recovery → new password → sign in with it
  {
    const backend = createBackend({ seedUsers: [SEED] });
    const page = await open({ backend });
    await go(page, `/login?next=${encodeURIComponent(NATIJA)}`, 'Tizimga kirish');
    await clickByText(page, 'main a', 'Parolni unutdingizmi?');
    await waitPath(page, () => location.pathname === '/forgot-password');
    check('forgot link keeps the return address', (await path(page)).includes(encodeURIComponent(NATIJA)));
    await page.type('#forgot-email', 'notogri');
    await page.click('button[type="submit"]');
    await sleep(150);
    check('forgot: malformed email flagged on the field', (await page.$eval('#forgot-email', (i) => i.getAttribute('aria-invalid'))) === 'true');
    await typeInto(page, '#forgot-email', SEED.email);
    await page.click('button[type="submit"]');
    await waitText(page, 'Pochtangizni tekshiring');
    check('forgot: "check your email" state after sending', backend.log.some((l) => l.startsWith('POST /recover')));
    await page.screenshot({ path: join(OUT, 'forgot-sent-1440.png') });
    // The recovery email link (implicit flow) — simulated with a recovery token for the seeded user.
    const recovery = backend.sessionFor(SEED.email);
    await page.goto(`${BASE}/reset-password#access_token=${recovery.access_token}&refresh_token=${recovery.refresh_token}&expires_in=3600&token_type=bearer&type=recovery`, { waitUntil: 'networkidle2' });
    await waitText(page, 'Yangi parol');
    await page.waitForSelector('#reset-password', { timeout: 10000 });
    check('reset: the 15-character rule is shown before typing', (await page.$eval('#reset-password-hint', (el) => el.textContent)).includes('Kamida 15 ta belgi'));
    await page.type('#reset-password', 'YangiParol2026');
    await page.type('#reset-confirm', 'YangiParol2026');
    await page.click('button[type="submit"]');
    await sleep(150);
    check('reset: 14 characters rejected (15-character minimum)', (await text(page)).includes('kamida 15 ta'));
    await typeInto(page, '#reset-password', 'Yangi parol 2026!');
    await typeInto(page, '#reset-confirm', 'Yangi parol 2026!');
    await page.click('button[type="submit"]');
    await waitText(page, 'Parol yangilandi');
    check('reset: success screen', backend.users.get(SEED.email).password === 'Yangi parol 2026!');
    await page.screenshot({ path: join(OUT, 'reset-done-1440.png') });
    await clickByText(page, 'main button', 'Oʻqishni davom ettirish');
    await page.waitForFunction((p) => location.pathname === p, { timeout: 15000 }, NATIJA);
    check('after reset the learner continues where recovery started', true, await path(page));
    // sign out, then sign in with the new password
    await page.click('header button[aria-label^="Profil"]');
    await clickByText(page, '[role="menu"] button', 'Tizimdan chiqish');
    await page.waitForFunction(() => location.pathname === '/', { timeout: 15000 });
    await go(page, '/login', 'Tizimga kirish');
    await page.type('#login-email', SEED.email);
    await page.type('#login-password', 'Yangi parol 2026!');
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
    check('plain sign-in (no return address) leads to Mening kurslarim with the new password', true);
    await go(page, '/reset-password');
    await waitText(page, 'Havola eskirgan', 8000);
    check('a signed-in user opening /reset-password without a recovery link gets no password form', !(await page.$('#reset-password')));
    await page.closeAll();

    const expired = await open();
    await go(expired, '/reset-password#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid', 'Havola eskirgan');
    check('expired recovery link → "Havola eskirgan" with a new-link action', (await text(expired)).includes('Yangi havola soʻrash'));
    await expired.screenshot({ path: join(OUT, 'reset-expired-1440.png') });
    await expired.closeAll();
  }

  // ── 4. Learner opens a lesson → takes a topic test → sees the saved result
  {
    const backend = createBackend({ seedUsers: [SEED] });
    backend.enrolled = true;
    const page = await open({ backend });
    await go(page, '/login', 'Tizimga kirish');
    await page.type('#login-email', SEED.email);
    await page.type('#login-password', SEED.password);
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => location.pathname === '/dashboard', { timeout: 15000 });
    await go(page, '/kurs/attestatsiya', 'Darsni boshlash');
    await clickByText(page, 'main a', 'Darsni boshlash');
    await page.waitForFunction(() => location.pathname.includes('/dars/'), { timeout: 15000 });
    // Deterministic: the lesson's step progress renders once its steps are loaded.
    await page.waitForSelector('ol[aria-label="Dars qadamlari"]', { timeout: 30000 });
    check('next-lesson button opens the lesson', true, await path(page));
    await page.screenshot({ path: join(OUT, 'lesson-1440.png') });

    await go(page, '/kurs/attestatsiya/testlar', 'Mavzu testlari');
    await clickByText(page, 'main button', 'Boshlash');
    await page.waitForFunction(() => location.pathname.includes('/imtihon/'), { timeout: 15000 });
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /boshlash/i.test(b.textContent)), { timeout: 20000 });
    await clickByText(page, 'button', 'oshlash');
    await page.waitForFunction(() => document.querySelector('[data-answer-option]') || document.getElementById('exam-input-answer'), { timeout: 20000 });
    const total = await page.evaluate(() => Number((document.body.textContent.match(/(\d+)\s*\/\s*(\d+)/) || [])[2] || 0));
    // Answer every question: first option for multiple choice, a short text for input questions.
    let answered = 0;
    let checkedSelection = false;
    for (let i = 0; i < 60; i++) {
      const opts = await page.$$('[data-answer-option]');
      if (opts.length) {
        await opts[0].click();
        if (!checkedSelection) {
          checkedSelection = true;
          await sleep(300); // let the 150ms colour transition finish
          const sel = await page.$eval('[data-answer-option][aria-pressed="true"]', (b) => getComputedStyle(b).backgroundColor);
          check('test: the selected answer is marked (aria-pressed + tinted background)', sel !== 'rgba(0, 0, 0, 0)' && sel !== 'rgb(255, 255, 255)', sel);
          await page.screenshot({ path: join(OUT, 'test-question-selected-1440.png') });
        }
      } else if (await page.$('#exam-input-answer')) {
        await page.type('#exam-input-answer', '1');
      } else break;
      answered++;
      const isLast = await page.evaluate(() => [...document.querySelectorAll('main button')].some((b) => b.offsetParent && b.textContent.trim() === 'Yakunlash' && b.className.includes('bg-cta')));
      if (isLast) break;
      await clickByText(page, 'main button', 'Keyingi');
      await sleep(150);
    }
    check(`test: answered ${answered} question(s)`, answered > 0, `total≈${total}`);
    const finishOrange = await page.evaluate(() => [...document.querySelectorAll('main button')].some((b) => b.offsetParent && b.textContent.trim() === 'Yakunlash' && b.className.includes('bg-cta')));
    check('test: on the last question "Yakunlash" turns into the orange main action', !!finishOrange);
    await clickByText(page, 'main button', 'Yakunlash');
    await waitText(page, 'Ha, yakunlash');
    await clickByText(page, 'button', 'Ha, yakunlash');
    await page.waitForFunction(() => location.pathname.includes('/natija'), { timeout: 20000 });
    await sleep(1500);
    check('test: graded by check-answer and the result page opens', backend.log.some((l) => l.startsWith('grade ')), await path(page));
    await page.screenshot({ path: join(OUT, 'test-result-1440.png'), fullPage: true });
    await go(page, NATIJA, 'Natija va tahlil');
    await page.reload({ waitUntil: 'networkidle2' });
    await page.waitForSelector('section[aria-label="Asosiy koʻrsatkichlar"]', { timeout: 20000 });
    const tests = await page.evaluate(() => {
      const tile = [...document.querySelectorAll('section[aria-label="Asosiy koʻrsatkichlar"] div')].find((d) => d.textContent.startsWith('Mavzu testlari'));
      return tile?.textContent ?? '';
    });
    check('analytics after reload shows the saved topic-test result (1/8)', tests.includes('1/8'), tests);
    await page.screenshot({ path: join(OUT, 'natija-with-result-1440.png'), fullPage: true });

    // ── 5. Sign-out: header and protected pages agree on guest mode
    await page.click('header button[aria-label^="Profil"]');
    await clickByText(page, '[role="menu"] button', 'Tizimdan chiqish');
    await page.waitForFunction(() => location.pathname === '/', { timeout: 15000 });
    // The tier key is reset to 'free' on sign-out by design; anything else is learner data.
    const leftovers = await page.evaluate(() =>
      Object.keys(localStorage).filter(
        (k) => /^(nur_|answers_|result_)/.test(k) && !(k === 'nur_academy_subscription_tier' && localStorage.getItem(k) === 'free')
      )
    );
    check('sign-out clears local learner data (test results, progress)', leftovers.length === 0, leftovers.join(','));
    await go(page, NATIJA, 'tizimga kiring');
    const h = await headerState(page);
    check('after sign-out the analytics page and header both show guest mode', !h.avatar && !h.xp && h.guestLogin, JSON.stringify(h));
    await go(page, '/certificates');
    await page.waitForFunction(() => location.pathname === '/login', { timeout: 15000 });
    check('after sign-out a protected page sends to sign-in with a return address', (await path(page)) === '/login?next=%2Fcertificates', await path(page));
    await page.closeAll();

    // ── 6. Clean browser session (new context, empty storage), same learner → saved result from the server
    const fresh = await open({ backend });
    await go(fresh, `/login?next=${encodeURIComponent(NATIJA)}`, 'Tizimga kirish');
    check('clean session starts with no local test results', (await fresh.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('result_')).length)) === 0);
    await fresh.type('#login-email', SEED.email);
    await fresh.type('#login-password', SEED.password);
    await fresh.click('button[type="submit"]');
    await fresh.waitForFunction((p) => location.pathname === p, { timeout: 15000 }, NATIJA);
    await fresh.waitForSelector('section[aria-label="Asosiy koʻrsatkichlar"]', { timeout: 20000 });
    const freshTests = await fresh.evaluate(() => {
      const tile = [...document.querySelectorAll('section[aria-label="Asosiy koʻrsatkichlar"] div')].find((d) => d.textContent.startsWith('Mavzu testlari'));
      return tile?.textContent ?? '';
    });
    check('clean session, same learner: analytics shows the server-saved topic-test result (1/8)', freshTests.includes('1/8'), freshTests);
    await fresh.screenshot({ path: join(OUT, 'natija-clean-session-1440.png'), fullPage: true });
    await fresh.closeAll();
  }

  // ── 7. Google: guest starts from the catalog course → Google → back in that same course
  {
    const backend = createBackend({ seedUsers: [SEED] });
    backend.oauthEmail = SEED.email;
    const page = await open({ backend });
    await go(page, '/courses', 'Kirish va boshlash');
    await clickByText(page, 'main button', 'Kirish va boshlash');
    await waitPath(page, () => location.pathname === '/login');
    const loginPath = await path(page);
    await waitText(page, 'Google bilan kirish'); // rendered once /auth/v1/settings confirms the provider
    await clickByText(page, 'main button', 'Google bilan kirish');
    await page.waitForFunction(() => location.pathname === '/kurs/attestatsiya' && !location.hash.includes('access_token'), { timeout: 20000 });
    const authorize = backend.log.find((l) => l.startsWith('GET /authorize')) ?? '';
    const redirectTo = new URL(`http://x${authorize.replace(/^GET /, '')}`).searchParams.get('redirect_to');
    check('Google: redirect_to is the original course, not the site root', redirectTo === `${new URL(BASE).origin}/kurs/attestatsiya`, redirectTo ?? 'none');
    check('Google: returns to the course the learner started from, signed in', (await headerState(page)).avatar, `${loginPath} → ${await path(page)}`);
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
