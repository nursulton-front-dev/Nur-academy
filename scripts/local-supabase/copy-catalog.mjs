// Copies the PUBLIC lesson catalog of the Informatika course from the cloud project
// (read-only GETs with the anon key from .env) into the LOCAL Supabase, so the
// local stand shows the real lessons. Writes go only to the local API.
//
// Answer keys are moved out of the public options into question_keys, exactly as
// migration 20261115100000 (stage0) does, so local grading works the intended way.
// Usage: node scripts/local-supabase/copy-catalog.mjs
import { readSupabaseEnv } from '../lib/supabaseMock.mjs';
import { localEnv } from './localEnv.mjs';

const COURSE = '0a7e57a7-0000-4000-8000-000000000001';
const cloud = readSupabaseEnv();
const local = localEnv();
if (cloud.url === local.url) throw new Error('cloud and local URLs are the same');

async function get(path) {
  const res = await fetch(`${cloud.url}/rest/v1/${path}`, { headers: { apikey: cloud.anon, Authorization: `Bearer ${cloud.anon}` } });
  if (!res.ok) throw new Error(`cloud GET ${path.split('?')[0]}: ${res.status} ${await res.text()}`);
  return res.json();
}
const inList = (ids) => `in.(${ids.join(',')})`;
async function getIn(table, select, column, ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 100) {
    out.push(...(await get(`${table}?select=${select}&${column}=${inList(ids.slice(i, i + 100))}&limit=10000`)));
  }
  return out;
}

const svc = { apikey: local.service, Authorization: `Bearer ${local.service}`, 'Content-Type': 'application/json' };
async function del(table, filter) {
  const res = await fetch(`${local.url}/rest/v1/${table}?${filter}`, { method: 'DELETE', headers: svc });
  if (!res.ok) throw new Error(`local DELETE ${table}: ${res.status} ${await res.text()}`);
}
async function put(table, rows, onConflict) {
  for (let i = 0; i < rows.length; i += 500) {
    const res = await fetch(`${local.url}/rest/v1/${table}${onConflict ? `?on_conflict=${onConflict}` : ''}`, {
      method: 'POST',
      headers: { ...svc, Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rows.slice(i, i + 500)),
    });
    if (!res.ok) throw new Error(`local POST ${table}: ${res.status} ${await res.text()}`);
  }
  console.log(`  ${table}: ${rows.length}`);
}

// ── read (cloud, GET only)
const [course] = await get(`courses?select=id,slug,title,description,price,is_published,order_index&id=eq.${COURSE}`);
const modules = await get(`modules?select=id,course_id,order_index&course_id=eq.${COURSE}`);
const moduleIds = modules.map((m) => m.id);
const moduleTr = await getIn('module_translations', 'module_id,locale,title', 'module_id', moduleIds);
const lessons = await getIn('lessons', 'id,module_id,video_url,content,order_index', 'module_id', moduleIds);
const lessonIds = lessons.map((l) => l.id);
const lessonTr = await getIn('lesson_translations', 'lesson_id,locale,title,content', 'lesson_id', lessonIds);
const steps = await getIn('lesson_steps', 'id,lesson_id,step_type,order_index', 'lesson_id', lessonIds);
const stepIds = steps.map((s) => s.id);
const stepTr = await getIn('lesson_step_translations', 'step_id,locale,title,content', 'step_id', stepIds);
const stepQ = await getIn('lesson_step_questions', 'step_id,question_id,order_index', 'step_id', stepIds);
const bank = await get('question_bank?select=id,domain,subdomain,question_type,difficulty,cognitive_level&limit=10000');
const bankIds = bank.map((q) => q.id);
const bankTr = await getIn('question_bank_translations', 'question_id,locale,question_text,options', 'question_id', bankIds);
console.log(`cloud: ${modules.length} modules, ${lessons.length} lessons, ${steps.length} steps, ${bank.length} questions`);

// ── split public options and answer keys (stage0 rules: exactly one marked answer)
const keys = [];
const skipped = new Set();
const typeOf = new Map(bank.map((q) => [q.id, q.question_type]));
const publicTr = bankTr.map((t) => {
  const opts = Array.isArray(t.options) ? t.options : [];
  const marked = opts.map((o, i) => (o && typeof o === 'object' && o.is_correct === true ? i : -1)).filter((i) => i >= 0);
  if (t.locale === 'uz') {
    if (marked.length === 1) {
      const text = typeof opts[marked[0]] === 'object' ? opts[marked[0]].text ?? '' : String(opts[marked[0]]);
      keys.push({
        question_id: t.question_id,
        key: typeOf.get(t.question_id) === 'input'
          ? { type: 'input', expected_answer: text, normalized_answer: text.trim().replace(/\s+/g, ' ').toLowerCase() }
          : { type: 'single', correct_index: marked[0], correct_text: text },
      });
    } else {
      skipped.add(t.question_id);
    }
  }
  return { ...t, options: opts.map((o) => (o && typeof o === 'object' ? o.text ?? '' : o)) };
});

// ── write (local only)
await del('lesson_step_questions', 'step_id=not.is.null');
await del('modules', `course_id=eq.${COURSE}`); // cascades to lessons and steps
await del('question_bank', 'id=not.is.null'); // synthetic seed questions and their keys
await put('courses', [course], 'id');
await put('modules', modules);
await put('module_translations', moduleTr);
await put('lessons', lessons);
await put('lesson_translations', lessonTr);
await put('lesson_steps', steps);
await put('lesson_step_translations', stepTr);
await put('question_bank', bank.map((q) => ({ ...q, course_id: COURSE, status: 'published', is_legacy: true })));
await put('question_bank_translations', publicTr);
await put('question_keys', keys);
await put('lesson_step_questions', stepQ.filter((r) => bankIds.includes(r.question_id)));
if (skipped.size) console.log(`  ${skipped.size} question(s) without exactly one marked answer: no key (as stage0 would refuse them)`);
console.log('done');
