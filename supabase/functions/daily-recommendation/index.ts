// Supabase Edge Function: daily-recommendation
// One plan per learner, course and day. The rules in dailyPlan.ts choose the steps; the model only words them.

import { profileById } from '../_shared/ai/courses/index.ts';
import { buildDailyPlan, planText, toPercents } from '../_shared/ai/dailyPlan.ts';
import { isLatinUzbek, toPlainText } from '../_shared/ai/guard.ts';
import { complete } from '../_shared/ai/provider.ts';
import { dailyPlanMessages, PROMPT_VERSION } from '../_shared/ai/prompts.ts';
import { closeCall, guarded, json, openSession, reserveCall, serveAi, tashkentDate, type AiDeps } from '../_shared/ai/runtime.ts';

const DAY_MS = 86_400_000;

export function handleDailyRecommendation(req: Request, deps?: AiDeps): Promise<Response> {
  return guarded('daily-recommendation', req, async () => {
    const session = await openSession(req, deps);
    if (session instanceof Response) return session;
    if (!session.isPro && !session.isAdmin) return json({ locked: true });
    const { admin, userId, now } = session;

    const body = await req.json().catch(() => ({}));
    const profile = profileById(body?.course_id);
    if (!profile || profile.status !== 'live') return json({ error: 'Bu kurs uchun AI Mentor hali yoqilmagan' }, 404);
    const courseId = profile.courseId as string;
    const currentLesson = typeof body?.current_lesson === 'string' ? body.current_lesson.slice(0, 80) : null;

    const today = tashkentDate(now);
    const { data: saved } = await admin
      .from('ai_daily_recommendations')
      .select('recommendation, action_links')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .eq('rec_date', today)
      .maybeSingle();
    if (saved) return json({ recommendation: saved.recommendation, action_links: saved.action_links ?? [], cached: true });

    const finished = (table: string, columns: string) =>
      admin
        .from(table)
        .select(columns)
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .not('finished_at', 'is', null)
        .order('finished_at', { ascending: false })
        .limit(20);
    const [{ data: diagnostics }, { data: exams }, { data: enrollment }] = await Promise.all([
      finished('diagnostic_attempts', 'total_score, results_by_domain, finished_at'),
      finished('exam_attempts', 'total_score, domain_scores, finished_at, exam_id_text, mock_exam_id'),
      admin.from('enrollments').select('goal_score').eq('user_id', userId).eq('course_id', courseId).maybeSingle(),
    ]);

    // Topic tests ("t1") and lesson practice cover one section and say nothing about the whole.
    // deno-lint-ignore no-explicit-any
    const mocks = (exams ?? []).filter((e: any) => e.mock_exam_id || !/^(t\d+|lesson:.+)$/.test(e.exam_id_text ?? ''));
    const diagnostic = diagnostics?.[0];
    const mock = mocks[0];
    const newest = mock && (!diagnostic || mock.finished_at > diagnostic.finished_at) ? mock : diagnostic;

    const plan = buildDailyPlan(profile, {
      goal: Number(enrollment?.goal_score ?? 70),
      score: newest ? Number(newest.total_score ?? 0) : null,
      domainPercent: toPercents(newest?.domain_scores ?? newest?.results_by_domain),
      currentLesson,
      mockExamCount: mocks.length,
      daysSinceMockExam: mock ? Math.floor((now.getTime() - new Date(mock.finished_at).getTime()) / DAY_MS) : null,
    });
    const links = plan.steps.map(({ label, href }) => ({ label, href }));

    const startedAt = Date.now();
    const booked = await reserveCall(session, { task: 'daily_plan', courseId, promptVersion: PROMPT_VERSION });
    if (booked.ok === false) return json({ recommendation: planText(plan), action_links: links, cached: false, source: 'rules' });

    const result = await complete(session.ai, { messages: dailyPlanMessages(profile, plan), maxTokens: 260 }, session.fetchFn);
    const words = result.ok ? toPlainText(result.text) : '';
    const usable = result.ok && isLatinUzbek(words);
    await closeCall(session, booked.id, {
      status: !result.ok ? 'model_failed' : usable ? 'answered' : 'guard_rejected',
      detail: result.ok !== false ? undefined : `${result.reason} ${result.detail ?? ''}`,
      startedAt,
      ...(result.ok ? result : {}),
    });
    // The rule-based text is not saved, so the next visit can still get the model's wording.
    if (!usable) return json({ recommendation: planText(plan), action_links: links, cached: false, source: 'rules' });

    const { error } = await admin
      .from('ai_daily_recommendations')
      .upsert({ user_id: userId, course_id: courseId, rec_date: today, recommendation: words, action_links: links }, { onConflict: 'user_id,course_id,rec_date' });
    if (error) console.error('[daily-recommendation] save failed:', error.message ?? error);
    return json({ recommendation: words, action_links: links, cached: false, source: 'ai' });
  });
}

serveAi(handleDailyRecommendation);
