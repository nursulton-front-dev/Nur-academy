// Supabase Edge Function: ask-mentor
// A learner's own question about the open lesson, answered from that lesson only and with its source shown.

import { defaultProfile, profileById, type CourseAiProfile } from '../_shared/ai/courses/index.ts';
import { mockExamRunning } from '../_shared/ai/access.ts';
import { isLatinUzbek, toPlainText } from '../_shared/ai/guard.ts';
import { pickPassages, readCitations, toPassages, type LessonSection } from '../_shared/ai/lessonText.ts';
import { complete } from '../_shared/ai/provider.ts';
import { askMessages, NOT_IN_LESSON, PROMPT_VERSION, type AskTurn } from '../_shared/ai/prompts.ts';
import { closeCall, guarded, json, lockedResponse, openSession, reserveCall, serveAi, type AiDeps, type AiSession } from '../_shared/ai/runtime.ts';

const MAX_QUESTION = 500;
const NOT_IN_LESSON_TEXT =
  'Bu savolga shu darsda javob topilmadi. Savolni dars mavzusiga yaqinroq qilib bering yoki kursdagi boshqa darsni oching.';

interface Lesson {
  title: string;
  sections: LessonSection[];
}

/**
 * Reads the lesson as the learner, so row-level security decides access: a locked lesson
 * simply comes back empty. Quiz steps are left out.
 */
async function loadLesson(session: AiSession, profile: CourseAiProfile, lessonId: string): Promise<Lesson | null> {
  const db = session.asUser;
  if (profile.lessonSource === 'course_documents') {
    const { data } = await db
      .from('course_documents')
      .select('body')
      .eq('course_id', profile.courseId)
      .eq('doc_key', profile.documentKey)
      .maybeSingle();
    // deno-lint-ignore no-explicit-any
    const lesson = data?.body?.lessons?.find((l: any) => l.lessonKey === lessonId);
    if (!lesson) return null;
    const text = (lesson.blocks ?? [])
      .map((b: { markdown?: string }) => b.markdown ?? '')
      .filter(Boolean)
      .join('\n\n');
    return text ? { title: lesson.title, sections: [{ title: lesson.title, text }] } : null;
  }

  const [{ data: lesson }, { data: steps }] = await Promise.all([
    db.from('lesson_translations').select('title').eq('lesson_id', lessonId).eq('locale', 'uz').maybeSingle(),
    db.from('lesson_steps').select('id, step_type, order_index').eq('lesson_id', lessonId).order('order_index', { ascending: true }),
  ]);
  const readable = (steps ?? []).filter((s: { step_type: string }) => s.step_type !== 'quiz');
  if (readable.length === 0) return null;
  const { data: texts } = await db
    .from('lesson_step_translations')
    .select('step_id, title, content')
    .eq('locale', 'uz')
    .in('step_id', readable.map((s: { id: string }) => s.id));
  const byStep = new Map<string, { title: string | null; content: string | null }>(
    (texts ?? []).map((t: { step_id: string; title: string | null; content: string | null }) => [t.step_id, t]),
  );
  const title = lesson?.title ?? 'Dars';
  const sections = readable
    .map((s: { id: string }) => byStep.get(s.id))
    .filter((t: { content: string | null } | undefined) => t?.content)
    .map((t: { title: string | null; content: string }) => ({ title: t.title || title, text: t.content }));
  return sections.length ? { title, sections } : null;
}

/** The last two exchanges, trimmed. Older turns cost tokens and rarely matter for a lesson question. */
function readHistory(raw: unknown): AskTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((t) => (t?.role === 'user' || t?.role === 'mentor') && typeof t?.text === 'string')
    .slice(-4)
    .map((t) => ({ role: t.role, text: t.text.slice(0, 700) }));
}

export function handleAskMentor(req: Request, deps?: AiDeps): Promise<Response> {
  return guarded('ask-mentor', req, async () => {
    const session = await openSession(req, deps);
    if (session instanceof Response) return session;
    if (!session.isPro && !session.isAdmin) return lockedResponse();

    const body = await req.json().catch(() => ({}));
    const courseId = typeof body.course_id === 'string' ? body.course_id : '';
    const lessonId = typeof body.lesson_id === 'string' ? body.lesson_id : '';
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!courseId || !lessonId || question.length < 3) return json({ error: 'Savolingizni yozing', code: 'bad_question' }, 400);
    if (question.length > MAX_QUESTION) {
      return json({ error: `Savol ${MAX_QUESTION} belgidan oshmasin`, code: 'bad_question' }, 400);
    }

    const profile = profileById(courseId) ?? defaultProfile(courseId);
    if (profile.status !== 'live') return json({ error: 'Bu kurs uchun AI Mentor hali yoqilmagan', code: 'not_ready' }, 404);
    if (await mockExamRunning(session.admin, session.userId, session.now)) {
      return json({ error: 'Sinov imtihoni davom etmoqda. AI Mentor imtihon tugagach ochiladi.', code: 'exam_running' }, 403);
    }

    const lesson = await loadLesson(session, profile, lessonId);
    if (!lesson) return json({ error: 'Bu dars matni AI Mentor uchun hali tayyor emas', code: 'no_lesson' }, 404);

    const startedAt = Date.now();
    const booked = await reserveCall(session, { task: 'ask', courseId, lessonId, promptVersion: PROMPT_VERSION });
    if (booked.ok === false) {
      return booked.reason === 'limit'
        ? json({ error: 'Bugungi savollar tugadi. Ertaga yana soʻrashingiz mumkin.', code: 'limit' }, 429)
        : json({ error: 'AI Mentor hozir javob bera olmayapti', code: 'unavailable' }, 503);
    }

    const passages = pickPassages(toPassages(lesson.sections), question);
    const result = await complete(
      session.ai,
      { messages: askMessages(profile, lesson.title, passages, readHistory(body.history), question), maxTokens: 500, temperature: 0.2 },
      session.fetchFn,
    );
    if (result.ok === false) {
      await closeCall(session, booked.id, { status: 'model_failed', detail: `${result.reason} ${result.detail ?? ''}`, startedAt });
      return json({ error: 'AI Mentor hozir javob bera olmayapti', code: 'unavailable' }, 503);
    }

    const { text, cited } = readCitations(toPlainText(result.text), passages);
    const status = text.includes(NOT_IN_LESSON) ? 'not_in_lesson' : cited.length === 0 || !isLatinUzbek(text) ? 'guard_rejected' : 'answered';
    await closeCall(session, booked.id, {
      status,
      detail: status === 'guard_rejected' ? (cited.length ? 'not_latin_uzbek' : 'no_source') : undefined,
      startedAt,
      ...result,
    });
    // An answer that names no passage of the lesson is not shown as fact.
    const grounded = status === 'answered';
    return json({
      answer: grounded ? text : NOT_IN_LESSON_TEXT,
      grounded,
      sources: grounded ? [...new Set(cited.map((p) => p.title))].slice(0, 3) : [],
      remaining: booked.remaining,
      request_id: booked.id,
    });
  });
}

serveAi(handleAskMentor);
