import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_PROFILES, defaultProfile, domainHint, profileById } from '../../../supabase/functions/_shared/ai/courses/index.ts';
import { correctAnswerText } from '../../../supabase/functions/_shared/ai/answerKey.ts';
import { buildDailyPlan, planText, toPercents } from '../../../supabase/functions/_shared/ai/dailyPlan.ts';
import { isLatinUzbek, leaksAnswer, toPlainText } from '../../../supabase/functions/_shared/ai/guard.ts';
import { pickPassages, readCitations, toPassages } from '../../../supabase/functions/_shared/ai/lessonText.ts';
import { complete } from '../../../supabase/functions/_shared/ai/provider.ts';
import { PROMPT_VERSION } from '../../../supabase/functions/_shared/ai/prompts.ts';
import { handleAskMentor } from '../../../supabase/functions/ask-mentor/index.ts';
import { handleDailyRecommendation } from '../../../supabase/functions/daily-recommendation/index.ts';
import { handleExplainMistake } from '../../../supabase/functions/explain-mistake/index.ts';
import { upcomingCourses } from '../../data/upcomingCourses.ts';
import { ATTESTATSIYA_COURSE_ID, ATTESTATSIYA_SLUG, GEOGRAFIYA_COURSE_ID, GEOGRAFIYA_SLUG } from '../courses.ts';
import { DOMAIN_LABELS } from '../domains.ts';
import stagingCourse from '../../data/geografiya/stagingCourseData.json';

// ── a tiny database ──────────────────────────────────────────────────────────────────────
type Row = Record<string, any>;
type Tables = Record<string, Row[]>;

function database(tables: Tables, options: { limit?: number; journal?: boolean } = {}) {
  let booked = 0;
  const from = (name: string) => {
    let rows = [...(tables[name] ?? [])];
    let write: (() => void) | null = null;
    let one = false;
    const q: any = {
      select: () => q,
      order: () => q,
      eq: (c: string, v: unknown) => ((rows = rows.filter((r) => r[c] === v)), q),
      is: (c: string, v: unknown) => ((rows = rows.filter((r) => (r[c] ?? null) === v)), q),
      in: (c: string, v: unknown[]) => ((rows = rows.filter((r) => v.includes(r[c]))), q),
      not: (c: string) => ((rows = rows.filter((r) => (r[c] ?? null) !== null)), q),
      limit: (n: number) => ((rows = rows.slice(0, n)), q),
      maybeSingle: () => ((one = true), q),
      update: (patch: Row) => ((write = () => rows.forEach((r) => Object.assign(r, patch))), q),
      upsert: (row: Row) => ((write = () => (tables[name] ??= []).push(row)), q),
      then: (done: (r: unknown) => void) => {
        write?.();
        done({ data: one ? rows[0] ?? null : rows, error: null });
      },
    };
    return q;
  };
  const rpc = async (_: string, args: Row) => {
    if (options.journal === false) return { data: null, error: new Error('function ai_reserve_call does not exist') };
    if (booked >= (options.limit ?? args.p_limit)) return { data: [], error: null };
    booked += 1;
    const id = `req-${booked}`;
    (tables.ai_requests ??= []).push({ id, ...args, status: 'started' });
    return { data: [{ request_id: id, remaining: args.p_limit - booked }], error: null };
  };
  return { from, rpc, auth: { getUser: async () => ({ data: { user: { id: 'u1' } }, error: null }) } };
}

function model(...answers: Array<string | number>) {
  const sent: any[] = [];
  const fetchFn = (async (_: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)));
    const next = answers.length > 1 ? answers.shift()! : answers[0];
    if (typeof next === 'number') return new Response('{"error":"x"}', { status: next });
    return new Response(JSON.stringify({ choices: [{ message: { content: next } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }));
  }) as unknown as typeof fetch;
  return { fetchFn, sent };
}

const AI = { apiKey: 'k', baseUrl: 'https://model.test', model: 'openai/gpt-oss-120b' };
const post = (body: unknown) => new Request('http://localhost/fn', { method: 'POST', body: JSON.stringify(body) });
const NOW = new Date('2026-12-31T10:00:00Z');

function call(handler: typeof handleAskMentor, body: unknown, tables: Tables, answers: Array<string | number>, options?: { limit?: number; journal?: boolean }) {
  const db = database(tables, options);
  const ai = model(...answers);
  return handler(post(body), { createClient: () => db, ai: { ...AI }, fetchFn: ai.fetchFn, now: () => NOW }).then(async (res) => ({
    status: res.status,
    body: (await res.json()) as Row,
    sent: ai.sent,
    tables,
  }));
}

const quizTables = (extra: Tables = {}): Tables => ({
  profiles: [{ id: 'u1', subscription_tier: 'pro', is_admin: false, xp: 100 }],
  question_bank: [{ id: 'q1', domain: 'mantiq_sanoq', course_id: ATTESTATSIYA_COURSE_ID, explanation_uz: '' }],
  question_bank_translations: [
    { question_id: 'q1', locale: 'uz', question_text: 'Ikkilik 1010 soni oʻnlikda nechaga teng?', options: [{ text: '8' }, { text: '10' }, { text: '12' }] },
  ],
  question_keys: [{ question_id: 'q1', key: { type: 'single', correct_index: 1 } }],
  ...extra,
});

// ── course profiles ──────────────────────────────────────────────────────────────────────
test('profiles match the courses, sections and slugs of the site', () => {
  const informatics = profileById(ATTESTATSIYA_COURSE_ID)!;
  assert.equal(informatics.slug, ATTESTATSIYA_SLUG);
  assert.deepEqual(Object.fromEntries(Object.entries(informatics.domains).map(([k, d]) => [k, d.label])), DOMAIN_LABELS);

  const geography = profileById(GEOGRAFIYA_COURSE_ID)!;
  assert.equal(geography.slug, GEOGRAFIYA_SLUG);
  const sections = (stagingCourse as any).sections as Record<string, { title: string }>;
  assert.deepEqual(
    Object.fromEntries(Object.entries(geography.domains).map(([k, d]) => [k, d.label])),
    Object.fromEntries(Object.entries(sections).map(([n, s]) => [`S${n}`, s.title])),
  );
});

test('every announced course has a draft profile, and a live profile always has a course id', () => {
  for (const course of upcomingCourses) assert.ok(COURSE_PROFILES.some((p) => p.slug === course.id), course.id);
  for (const p of COURSE_PROFILES) assert.equal(p.status === 'live', p.courseId !== null, p.slug);
});

test('a hint never comes from another section or course', () => {
  const geography = profileById(GEOGRAFIYA_COURSE_ID)!;
  assert.equal(domainHint(geography, 'S10'), geography.domains.S10.hint); // used to match S1
  assert.equal(domainHint(geography, 'mantiq_sanoq'), domainHint(defaultProfile('x'), null));
});

// ── checks of model output ───────────────────────────────────────────────────────────────
test('leaksAnswer finds the answer by text, suffix, number and letter', () => {
  const q = 'Qaysi qatlam ozonni saqlaydi?';
  assert.ok(leaksAnswer('Bu stratosferada joylashgan.', 'Stratosfera', q));
  assert.ok(leaksAnswer('Toʻgʻri javob – B variant.', 'Stratosfera', q));
  assert.ok(leaksAnswer('Natija 10 boʻladi.', '10', 'Nechaga teng?'));
  assert.ok(leaksAnswer('Natija 10ga teng.', '10', 'Nechaga teng?'));
  assert.ok(!leaksAnswer('Razryadlar 100 va 1010 ni solishtiring.', '10', 'Nechaga teng?'));
  assert.ok(!leaksAnswer('Balandlik boʻyicha qatlamlarni eslang.', 'Stratosfera', q));
  assert.ok(!leaksAnswer('Axborot taʼrifini eslang.', 'Axborot', 'Axborot nima?'));
  assert.ok(leaksAnswer("Bu o'lchov", 'Oʻlchov', q));
});

test('only Latin Uzbek passes, and Markdown is removed', () => {
  assert.ok(isLatinUzbek('Oʻzbekiston iqlimi kontinental, 25 °C.'));
  assert.ok(!isLatinUzbek('Правильный ответ: климат'));
  assert.equal(toPlainText('## Sarlavha\n**Muhim** fikr <think>x</think>\n* bir'), 'Sarlavha\nMuhim fikr \n- bir');
});

test('the key of every question type becomes readable text', () => {
  assert.equal(correctAnswerText({ correct_index: 1 }, [{ text: 'a' }, { text: 'b' }]), 'b');
  assert.equal(correctAnswerText({ expected_answer: '11001' }, []), '11001');
  assert.equal(correctAnswerText({ correct_pairs: { 1: 'B' } }, []), '1 – B');
  assert.equal(correctAnswerText({ correct_order: ['c', 'a'] }, []), 'c, a');
});

// ── provider ─────────────────────────────────────────────────────────────────────────────
test('a retired model fails at once, a busy one is retried', async () => {
  const retired = model(404);
  const r1 = await complete(AI, { messages: [], maxTokens: 10 }, retired.fetchFn);
  assert.equal(r1.ok, false);
  assert.equal(retired.sent.length, 1);

  const busy = model(503, 'Salom');
  const r2 = await complete(AI, { messages: [], maxTokens: 10 }, busy.fetchFn);
  assert.equal(r2.ok && r2.text, 'Salom');
  assert.equal(busy.sent.length, 2);
});

// ── explain-mistake ──────────────────────────────────────────────────────────────────────
test('an explanation asked before the answer is open comes back as a hint', async () => {
  const early = await call(handleExplainMistake, { question_id: 'q1', user_answer_index: 0, mode: 'explanation' }, quizTables(), ['Razryadlarni oʻngdan sanang.']);
  assert.equal(early.body.mode, 'hint');

  const open = quizTables({ quiz_attempts: [{ user_id: 'u1', question_id: 'q1', wrong_count: 2 }] });
  const later = await call(handleExplainMistake, { question_id: 'q1', user_answer_index: 0, mode: 'explanation' }, open, ['Toʻgʻri javob 10, chunki 8 + 2 = 10.']);
  assert.equal(later.body.mode, 'explanation');
  assert.equal(later.tables.ai_explanations[0].prompt_version, PROMPT_VERSION);
});

test('a hint that names the answer is replaced and not cached', async () => {
  const r = await call(handleExplainMistake, { question_id: 'q1', user_answer_index: 0, mode: 'hint' }, quizTables(), ['Javob 10 boʻladi, oʻylab koʻring.']);
  assert.equal(r.body.explanation, profileById(ATTESTATSIYA_COURSE_ID)!.domains.mantiq_sanoq.hint);
  assert.equal(r.tables.ai_explanations, undefined);
  assert.equal(r.tables.ai_requests[0].status, 'guard_rejected');
  assert.ok(!JSON.stringify(r.tables.ai_requests).includes('Javob 10'), 'the journal keeps no texts');
});

test('without a model or the journal the learner still gets true text and nothing is cached', async () => {
  const shown = { quiz_attempts: [{ user_id: 'u1', question_id: 'q1', wrong_count: 2 }] };
  const down = await call(handleExplainMistake, { question_id: 'q1', user_answer_index: 0 }, quizTables(shown), [404]);
  assert.match(down.body.explanation, /^Toʻgʻri javob: 10\./);
  assert.equal(down.tables.ai_explanations, undefined);

  const noJournal = await call(handleExplainMistake, { question_id: 'q1', user_answer_index: 0 }, quizTables(shown), ['x'], { journal: false });
  assert.equal(noJournal.status, 200);
  assert.equal(noJournal.sent.length, 0);
});

test('a running exam blocks its questions; an attempt left open past its time does not', async () => {
  const attempt = (hoursAgo: number) => ({
    exam_attempts: [{ user_id: 'u1', question_ids: ['q1'], finished_at: null, started_at: new Date(NOW.getTime() - hoursAgo * 3_600_000).toISOString() }],
  });
  const body = { question_id: 'q1', user_answer_index: 0, mode: 'hint' };
  assert.equal((await call(handleExplainMistake, body, quizTables(attempt(1)), ['Oʻylang.'])).status, 403);
  assert.equal((await call(handleExplainMistake, body, quizTables(attempt(9)), ['Oʻylang.'])).status, 200);
});

// ── ask-mentor ───────────────────────────────────────────────────────────────────────────
const lessonTables = (extra: Tables = {}): Tables => ({
  profiles: [{ id: 'u1', subscription_tier: 'pro' }],
  lesson_translations: [{ lesson_id: 'l1', locale: 'uz', title: 'Sanoq sistemalari' }],
  lesson_steps: [
    { id: 's1', lesson_id: 'l1', step_type: 'text', order_index: 1 },
    { id: 's2', lesson_id: 'l1', step_type: 'quiz', order_index: 2 },
  ],
  lesson_step_translations: [
    { step_id: 's1', locale: 'uz', title: 'Razryad', content: 'Razryad – raqamning sondagi oʻrni.' },
    { step_id: 's2', locale: 'uz', title: 'Test', content: 'MAXFIY TEST' },
  ],
  ...extra,
});
const ASK = { course_id: ATTESTATSIYA_COURSE_ID, lesson_id: 'l1', question: 'Razryad nima?' };

test('ask-mentor answers from the lesson and names the source; quiz steps are not sent', async () => {
  const r = await call(handleAskMentor, ASK, lessonTables(), ['Razryad raqamning oʻrnini bildiradi [1].']);
  assert.equal(r.status, 200);
  assert.equal(r.body.answer, 'Razryad raqamning oʻrnini bildiradi.');
  assert.deepEqual(r.body.sources, ['Razryad']);
  assert.equal(r.body.remaining, 29);
  assert.ok(!JSON.stringify(r.sent).includes('MAXFIY'));
});

test('ask-mentor does not pass off an unsourced or missing answer as a fact', async () => {
  for (const reply of ['Bu umumiy bilim.', 'DARSDA_YOQ', 'Manba oʻylab topilgan [7].']) {
    const r = await call(handleAskMentor, ASK, lessonTables(), [reply]);
    assert.equal(r.body.grounded, false, reply);
    assert.deepEqual(r.body.sources, []);
  }
});

test('ask-mentor is closed for Free, during a mock exam, over the limit and for a hidden lesson', async () => {
  const free = await call(handleAskMentor, ASK, lessonTables({ profiles: [{ id: 'u1', subscription_tier: 'free' }] }), ['x']);
  assert.equal(free.status, 403);
  assert.equal(free.body.locked, true);
  assert.equal(free.sent.length, 0);

  const running = (row: Row) => lessonTables({ exam_attempts: [{ user_id: 'u1', finished_at: null, started_at: NOW.toISOString(), ...row }] });
  assert.equal((await call(handleAskMentor, ASK, running({ mock_exam_id: 'm1' }), ['x'])).body.code, 'exam_running');
  assert.equal((await call(handleAskMentor, ASK, running({ exam_id_text: 't3' }), ['Javob [1].'])).status, 200);

  assert.equal((await call(handleAskMentor, ASK, lessonTables(), ['x'], { limit: 0 })).status, 429);
  assert.equal((await call(handleAskMentor, ASK, lessonTables({ lesson_steps: [] }), ['x'])).body.code, 'no_lesson');
});

test('ask-mentor reads a Geografiya lesson from the course document', async () => {
  const tables: Tables = {
    profiles: [{ id: 'u1', subscription_tier: 'pro' }],
    course_documents: [
      { course_id: GEOGRAFIYA_COURSE_ID, doc_key: 'course', body: { lessons: [{ lessonKey: 'C-M1-D1', title: 'Dalil', blocks: [{ type: 'md', markdown: '## Kuzatish\nKuzatish – birinchi dalil.' }] }] } },
    ],
  };
  const r = await call(handleAskMentor, { course_id: GEOGRAFIYA_COURSE_ID, lesson_id: 'C-M1-D1', question: 'Kuzatish nima?' }, tables, ['Kuzatish birinchi dalil [1]']);
  assert.deepEqual(r.body.sources, ['Kuzatish']);
});

// ── lesson passages ──────────────────────────────────────────────────────────────────────
test('a long lesson is narrowed to the passages the question is about, in lesson order', () => {
  const filler = Array.from({ length: 30 }, (_, i) => `## Boʻlim ${i}\n\n${'umumiy matn soʻzlari '.repeat(40)}`);
  filler[25] = `## Daryolar\n\n${'Amudaryo daryosining suvi muzliklardan boshlanadi. '.repeat(12)}`;
  const all = toPassages([{ title: 'Dars', text: filler.join('\n\n') }]);
  const picked = pickPassages(all, 'Daryolar qayerdan suv oladi?');
  assert.ok(picked.length < all.length);
  assert.ok(picked.some((p) => p.title === 'Daryolar'));
  assert.deepEqual(picked.map((p) => p.n), [...picked.map((p) => p.n)].sort((a, b) => a - b));
  assert.deepEqual(readCitations('A [1, 2]. B [99].', all).cited.map((p) => p.n), [1, 2]);
});

// ── daily plan ───────────────────────────────────────────────────────────────────────────
test('the plan follows the results and links only to pages of its own course', () => {
  const geography = profileById(GEOGRAFIYA_COURSE_ID)!;
  const plan = buildDailyPlan(geography, {
    goal: 70, score: 48, domainPercent: { S7: 30, S1: 90 }, currentLesson: 'C-M6-D1', mockExamCount: 0, daysSinceMockExam: null,
  });
  assert.deepEqual(plan.steps.map((s) => s.kind), ['lesson', 'mock_exam']);
  assert.ok(plan.steps.every((s) => s.href.startsWith('/kurs/geografiya/')));
  assert.match(planText(plan), /48 ball/);

  const fresh = buildDailyPlan(geography, { goal: 70, score: null, domainPercent: {}, currentLesson: null, mockExamCount: 0, daysSinceMockExam: null });
  assert.equal(fresh.steps[0].kind, 'diagnostic');
  assert.deepEqual(toPercents({ a: { percentage: 40 }, b: { correct: 1, total: 4 } }), { a: 40, b: 25 });
});

test('daily-recommendation keeps separate plans per course and survives a dead model', async () => {
  const tables: Tables = {
    profiles: [{ id: 'u1', subscription_tier: 'pro' }],
    ai_daily_recommendations: [{ user_id: 'u1', course_id: ATTESTATSIYA_COURSE_ID, rec_date: '2026-12-31', recommendation: 'Informatika rejasi', action_links: [] }],
  };
  const saved = await call(handleDailyRecommendation, { course_id: ATTESTATSIYA_COURSE_ID }, tables, ['x']);
  assert.equal(saved.body.recommendation, 'Informatika rejasi');
  const other = await call(handleDailyRecommendation, { course_id: GEOGRAFIYA_COURSE_ID }, tables, [404]);
  assert.equal(other.body.source, 'rules');
  assert.equal(other.body.action_links[0].href, '/kurs/geografiya/diagnostika');
  assert.equal(tables.ai_daily_recommendations.length, 1);
});
