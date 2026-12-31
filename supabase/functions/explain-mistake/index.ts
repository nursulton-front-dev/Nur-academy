// Supabase Edge Function: explain-mistake
// AI Mentor on a wrong answer: a hint after the first try, a full explanation once the answer is open.
// Order of sources: cached model answer → model → the author's note → the section hint.

import { COURSE_PROFILES, defaultProfile, domainHint, domainLabel, profileById, type CourseAiProfile } from '../_shared/ai/courses/index.ts';
import { answerAlreadyShown, inRunningExam } from '../_shared/ai/access.ts';
import { correctAnswerText, optionTexts } from '../_shared/ai/answerKey.ts';
import { isLatinUzbek, leaksAnswer, toPlainText } from '../_shared/ai/guard.ts';
import { complete } from '../_shared/ai/provider.ts';
import { explanationMessages, hintMessages, PROMPT_VERSION, type MistakeInput } from '../_shared/ai/prompts.ts';
import { closeCall, guarded, json, lockedResponse, openSession, reserveCall, serveAi, type AiDeps } from '../_shared/ai/runtime.ts';

export { corsHeaders } from '../_shared/ai/runtime.ts';
export type ExplainMistakeDeps = AiDeps;

type Mode = 'hint' | 'explanation';

/** Section hints of every course by domain code. */
export const FALLBACK_EXPLANATIONS = Object.fromEntries(
  COURSE_PROFILES.flatMap((p) => Object.entries(p.domains).map(([code, d]) => [code, d.hint])),
);

/** Text without a model: only facts we hold (the key, the author's note, the section), nothing invented. */
export function textWithoutModel(profile: CourseAiProfile, domain: string | null, mode: Mode, input: MistakeInput): string {
  if (mode === 'hint') return domainHint(profile, domain);
  const parts = [
    input.correct ? `Toʻgʻri javob: ${input.correct}.` : '',
    input.authorNote ?? '',
    domain && profile.domains[domain] ? `Takrorlash uchun boʻlim: ${domainLabel(profile, domain)}.` : '',
  ].filter(Boolean);
  return parts.join(' ') || domainHint(profile, domain);
}

export function handleExplainMistake(req: Request, deps?: ExplainMistakeDeps): Promise<Response> {
  return guarded('explain-mistake', req, async () => {
    const session = await openSession(req, deps);
    if (session instanceof Response) return session;
    if (!session.isPro && !session.isAdmin) return lockedResponse();
    const { admin, userId } = session;

    const body = await req.json().catch(() => ({}));
    const questionId = typeof body.question_id === 'string' ? body.question_id : '';
    const chosenIndex = Number(body.user_answer_index);
    if (!questionId || !Number.isInteger(chosenIndex)) {
      return json({ error: 'Missing question_id or user_answer_index' }, 400);
    }

    if (await inRunningExam(admin, userId, questionId, session.now)) {
      return json({ error: 'Forbidden: Question is part of an active exam attempt', allowed: false }, 403);
    }

    // Asking for an explanation does not open the answer: before that the learner gets a hint.
    let mode: Mode = body.mode === 'hint' ? 'hint' : 'explanation';
    if (mode === 'explanation' && !session.isAdmin && !(await answerAlreadyShown(admin, userId, questionId))) mode = 'hint';

    const [{ data: text }, { data: meta }] = await Promise.all([
      admin.from('question_bank_translations').select('question_text, options').eq('question_id', questionId).eq('locale', 'uz').maybeSingle(),
      admin.from('question_bank').select('domain, course_id, explanation_uz').eq('id', questionId).maybeSingle(),
    ]);
    // Nothing to talk about: the page hides the block.
    if (!text) return json({ explanation: null, mode, source: 'not_found' });

    const courseId: string | null = meta?.course_id ?? null;
    // Questions from before courses existed belong to the first course.
    const profile = courseId ? profileById(courseId) ?? defaultProfile(courseId) : COURSE_PROFILES[0];

    const { data: cached } = await admin
      .from('ai_explanations')
      .select('explanation')
      .eq('question_id', questionId)
      .eq('locale', 'uz')
      .eq('user_answer_index', chosenIndex)
      .eq('mode', mode)
      .eq('prompt_version', PROMPT_VERSION)
      .maybeSingle();
    if (cached?.explanation) return json({ explanation: cached.explanation, mode, cached: true, source: 'ai' });

    const { data: keyRow } = await admin.from('question_keys').select('key').eq('question_id', questionId).maybeSingle();
    const options = optionTexts(text.options);
    const domain: string | null = meta?.domain ?? null;
    const input: MistakeInput = {
      question: String(text.question_text ?? ''),
      options,
      chosen: options[chosenIndex] ?? null,
      correct: correctAnswerText(keyRow?.key, text.options),
      section: domain ? domainLabel(profile, domain) : null,
      authorNote: meta?.explanation_uz?.trim() || null,
    };

    const withoutModel = () =>
      json({
        explanation: textWithoutModel(profile, domain, mode, input),
        mode,
        cached: false,
        source: mode === 'explanation' && input.authorNote ? 'author' : 'section',
      });

    const startedAt = Date.now();
    const booked = await reserveCall(session, { task: mode, courseId, questionId, promptVersion: PROMPT_VERSION });
    if (booked.ok === false) return withoutModel();

    const result = await complete(
      session.ai,
      { messages: mode === 'hint' ? hintMessages(profile, input) : explanationMessages(profile, input), maxTokens: 350, temperature: 0.3 },
      session.fetchFn,
    );
    if (result.ok === false) {
      await closeCall(session, booked.id, { status: 'model_failed', detail: `${result.reason} ${result.detail ?? ''}`, startedAt });
      return withoutModel();
    }

    const answer = toPlainText(result.text);
    const problem = !isLatinUzbek(answer)
      ? 'not_latin_uzbek'
      : mode === 'hint' && leaksAnswer(answer, input.correct, input.question)
        ? 'hint_leaks_answer'
        : null;
    await closeCall(session, booked.id, { status: problem ? 'guard_rejected' : 'answered', detail: problem ?? undefined, startedAt, ...result });
    if (problem) return withoutModel();

    // Only checked model answers are cached: a temporary outage must not freeze a stand-in text.
    const { error: cacheError } = await admin.from('ai_explanations').upsert(
      {
        question_id: questionId,
        locale: 'uz',
        user_answer_index: chosenIndex,
        mode,
        explanation: answer,
        model: result.model,
        prompt_version: PROMPT_VERSION,
      },
      { onConflict: 'question_id,locale,user_answer_index,mode' },
    );
    if (cacheError) console.error('[explain-mistake] cache write failed:', cacheError.message ?? cacheError);

    return json({ explanation: answer, mode, cached: false, source: 'ai', request_id: booked.id });
  });
}

serveAi(handleExplainMistake);
