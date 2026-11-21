// In-browser Supabase stand-in for end-to-end checks (puppeteer request interception).
// Auth (password sign-in, sign-up, recovery, user update, sign-out) and the
// learner's personal tables are simulated; public catalog data (courses,
// modules, lessons, question bank) is passed through to the real project with
// the anon key, so counts and questions are real.
import { readFileSync } from 'node:fs';

export function readSupabaseEnv() {
  const env = Object.fromEntries(
    readFileSync('.env', 'utf8')
      .split('\n')
      .filter((l) => /^VITE_SUPABASE_/.test(l))
      .map((l) => l.split('=').map((s) => s.trim().replace(/^["']|["']$/g, '')))
  );
  return { url: env.VITE_SUPABASE_URL, anon: env.VITE_SUPABASE_ANON_KEY };
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };

function makeUser(id, email, fullName) {
  return {
    id,
    aud: 'authenticated',
    role: 'authenticated',
    email,
    email_confirmed_at: '2026-11-01T00:00:00Z',
    user_metadata: { full_name: fullName },
    app_metadata: { provider: 'email', providers: ['email'] },
    created_at: '2026-11-01T00:00:00Z',
  };
}

/** One mock backend per browser context. */
export function createBackend({ seedUsers = [], completedLessons = [] } = {}) {
  const users = new Map(); // email -> { user, password }
  const tokens = new Map(); // access token -> email
  const log = [];
  let n = 1;
  for (const u of seedUsers) {
    users.set(u.email, { user: makeUser(`00000000-0000-4000-8000-00000000000${n++}`, u.email, u.name), password: u.password });
  }
  const sessionFor = (email) => {
    const token = `tok-${Math.random().toString(36).slice(2)}`;
    tokens.set(token, email);
    return {
      access_token: token,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: `ref-${token}`,
      user: users.get(email).user,
    };
  };
  return { users, tokens, log, sessionFor, completedLessons, examResults: [], enrolled: false };
}

function respond(req, status, body) {
  return req.respond({ status, contentType: 'application/json', headers: CORS, body: body === undefined ? '' : JSON.stringify(body) });
}

function bearerEmail(req, backend) {
  const auth = req.headers()['authorization'] || '';
  return backend.tokens.get(auth.replace(/^Bearer\s+/i, '')) ?? null;
}

async function handleAuth(req, url, backend) {
  const path = url.pathname.replace('/auth/v1', '');
  const body = req.postData() ? JSON.parse(req.postData()) : {};
  backend.log.push(`${req.method()} ${path}${url.search}`);

  if (path === '/settings') return respond(req, 200, { external: { email: true, google: true, phone: false }, mailer_autoconfirm: true });
  if (path === '/token' && url.searchParams.get('grant_type') === 'password') {
    const entry = backend.users.get(String(body.email).toLowerCase());
    if (!entry || entry.password !== body.password) {
      return respond(req, 400, { code: 'invalid_credentials', error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' });
    }
    return respond(req, 200, backend.sessionFor(entry.user.email));
  }
  if (path === '/token' && url.searchParams.get('grant_type') === 'refresh_token') {
    const email = [...backend.tokens.entries()].find(([t]) => `ref-${t}` === body.refresh_token)?.[1];
    return email ? respond(req, 200, backend.sessionFor(email)) : respond(req, 400, { error: 'invalid_grant', error_description: 'Invalid Refresh Token' });
  }
  if (path === '/signup') {
    const email = String(body.email).toLowerCase();
    if (backend.users.has(email)) return respond(req, 422, { code: 'user_already_exists', msg: 'User already registered', error_code: 'user_already_exists' });
    const id = `00000000-0000-4000-8000-0000000${String(100 + backend.users.size).padStart(5, '0')}`;
    backend.users.set(email, { user: makeUser(id, email, body.data?.full_name ?? ''), password: body.password });
    return respond(req, 200, backend.sessionFor(email));
  }
  if (path === '/recover') return respond(req, 200, {});
  if (path === '/user' && req.method() === 'GET') {
    const email = bearerEmail(req, backend);
    return email ? respond(req, 200, backend.users.get(email).user) : respond(req, 401, { msg: 'invalid JWT' });
  }
  if (path === '/user' && req.method() === 'PUT') {
    const email = bearerEmail(req, backend);
    if (!email) return respond(req, 401, { msg: 'Auth session missing!' });
    if (body.password) backend.users.get(email).password = body.password;
    return respond(req, 200, backend.users.get(email).user);
  }
  if (path === '/logout') {
    const auth = req.headers()['authorization'] || '';
    backend.tokens.delete(auth.replace(/^Bearer\s+/i, ''));
    return respond(req, 204);
  }
  return respond(req, 404, { msg: `mock: ${path} not handled` });
}

async function handleRest(req, url, backend, anon) {
  const table = url.pathname.replace('/rest/v1/', '');
  const single = (req.headers()['accept'] || '').includes('vnd.pgrst.object');
  const one = (rows) => (single ? rows[0] ?? null : rows);
  const email = bearerEmail(req, backend);
  const user = email ? backend.users.get(email).user : null;
  const course = { id: '0a7e57a7-0000-4000-8000-000000000001', slug: 'attestatsiya', title: "Informatika o'qituvchilari attestatsiyasi", description: null, cover_url: null, price: 0, is_published: true };

  switch (table) {
    case 'enrollments': {
      if (!user) return respond(req, 200, one([]));
      if (req.method() !== 'GET') {
        backend.enrolled = true;
        return respond(req, 201, one([{ user_id: user.id, course_id: course.id, enrolled_at: new Date().toISOString(), goal_score: null, diagnostic_completed: false, onboarding_completed: true }]));
      }
      if (!backend.enrolled) return respond(req, 200, one([]));
      if (url.searchParams.get('select')?.includes('courses(')) return respond(req, 200, [{ enrolled_at: '2026-11-01T00:00:00Z', tier: 'free', diagnostic_completed: false, courses: course }]);
      if (url.searchParams.get('course_id')) return respond(req, 200, one([{ user_id: user.id, course_id: course.id, enrolled_at: '2026-11-01T00:00:00Z', goal_score: null, diagnostic_completed: false, onboarding_completed: true }]));
      return respond(req, 200, [{ course_id: course.id }]);
    }
    case 'progress':
      return respond(req, 200, user ? backend.completedLessons.map((id) => ({ lesson_id: id, step_id: null, completed: true, completed_at: new Date().toISOString() })) : []);
    case 'profiles':
      return respond(req, 200, one(user ? [{ xp: 50, level: 1, streak_days: 1, last_active_date: null, subscription_tier: 'free' }] : []));
    case 'xp_events':
      return respond(req, 200, one([]));
    case 'diagnostic_attempts':
    case 'campaigns':
      return respond(req, 200, one([]));
    case 'exam_attempts':
      if (req.method() !== 'GET') backend.examResults.push(JSON.parse(req.postData() || '{}'));
      return respond(req, 201, one([]));
    default:
      if (req.method() === 'GET') return req.continue({ headers: { ...req.headers(), authorization: `Bearer ${anon}`, apikey: anon } });
      return respond(req, 200, one([]));
  }
}

async function handleFunctions(req, url, backend) {
  const name = url.pathname.replace('/functions/v1/', '');
  if (name === 'check-answer') {
    const body = JSON.parse(req.postData() || '{}');
    const results = {};
    // Deterministic grading for the mock: option index 0 counts as correct.
    for (const item of body.batch ?? []) results[item.question_id] = { is_correct: item.user_answer === 0, correct_answer: 0, explanation: '' };
    backend.log.push(`grade ${Object.keys(results).length}`);
    return respond(req, 200, { results });
  }
  return respond(req, 200, { locked: true });
}

/** Attaches the mock to a page. Returns nothing; inspect `backend` afterwards. */
export async function attachMock(page, backend, { url: supaUrl, anon }) {
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const u = req.url();
    if (/google-analytics|googletagmanager|yandex|mc\.yandex|_vercel|vercel-insights/.test(u)) return req.respond({ status: 204, body: '' });
    if (!u.startsWith(supaUrl)) return req.continue();
    if (req.method() === 'OPTIONS') return req.respond({ status: 200, headers: CORS, body: '' });
    const url = new URL(u);
    const handler = url.pathname.startsWith('/auth/v1')
      ? handleAuth(req, url, backend)
      : url.pathname.startsWith('/functions/v1')
        ? handleFunctions(req, url, backend)
        : handleRest(req, url, backend, anon);
    handler.catch((err) => {
      console.log('  [mock error]', err.message);
      req.abort().catch(() => {});
    });
  });
}
