/** What a learner may be told about a question right now. Decided from server-side rows only. */
// deno-lint-ignore no-explicit-any
type Client = any;

interface AttemptRow {
  question_ids?: string[] | null;
  mock_exam_id?: string | null;
  course_id?: string | null;
  started_at?: string | null;
  exam_id_text?: string | null;
}

/** Exam attempts that are still running. An attempt left open past its time does not count. */
export async function runningExams(admin: Client, userId: string, now: Date): Promise<AttemptRow[]> {
  const { data } = await admin
    .from('exam_attempts')
    .select('question_ids, mock_exam_id, course_id, started_at, exam_id_text')
    .eq('user_id', userId)
    .is('finished_at', null);
  const open: AttemptRow[] = data ?? [];
  if (open.length === 0) return [];

  const courseIds = [...new Set(open.map((a) => a.course_id).filter(Boolean))];
  const { data: courses } = courseIds.length
    ? await admin.from('courses').select('id, exam_duration_minutes').in('id', courseIds)
    : { data: [] };
  const minutes = new Map<string, number>((courses ?? []).map((c: { id: string; exam_duration_minutes?: number }) => [c.id, c.exam_duration_minutes || 120]));

  return open.filter((a) => {
    const allowed = (a.course_id && minutes.get(a.course_id)) || 120;
    const started = new Date(a.started_at ?? now).getTime();
    return now.getTime() - started < (allowed + 5) * 60_000;
  });
}

async function mockExamHas(admin: Client, mockIds: string[], questionId: string): Promise<boolean> {
  if (mockIds.length === 0) return false;
  const { data } = await admin
    .from('mock_exam_questions')
    .select('question_id')
    .in('mock_exam_id', mockIds)
    .eq('question_id', questionId)
    .limit(1);
  return (data ?? []).length > 0;
}

const mockIdsOf = (attempts: AttemptRow[]) => [...new Set(attempts.map((a) => a.mock_exam_id).filter(Boolean))] as string[];

export async function inRunningExam(admin: Client, userId: string, questionId: string, now: Date): Promise<boolean> {
  const running = await runningExams(admin, userId, now);
  if (running.some((a) => a.question_ids?.includes(questionId))) return true;
  return mockExamHas(admin, mockIdsOf(running), questionId);
}

/** Is a timed mock exam running? Topic tests ("t1") and lesson practice ("lesson:…") are not exams. */
export async function mockExamRunning(admin: Client, userId: string, now: Date): Promise<boolean> {
  const running = await runningExams(admin, userId, now);
  return running.some((a) => a.mock_exam_id || !/^(t\d+|lesson:.+)$/.test(a.exam_id_text ?? ''));
}

/**
 * The answer may be explained only when the platform has already shown it to this learner:
 * two wrong tries in a lesson quiz, or a finished diagnostic, test or exam with this question.
 */
export async function answerAlreadyShown(admin: Client, userId: string, questionId: string): Promise<boolean> {
  const { data: quiz } = await admin
    .from('quiz_attempts')
    .select('wrong_count')
    .eq('user_id', userId)
    .eq('question_id', questionId)
    .maybeSingle();
  if ((quiz?.wrong_count ?? 0) >= 2) return true;

  for (const table of ['exam_attempts', 'diagnostic_attempts']) {
    const { data } = await admin
      .from(table)
      .select(table === 'exam_attempts' ? 'question_ids, mock_exam_id' : 'question_ids')
      .eq('user_id', userId)
      .not('finished_at', 'is', null);
    const finished: AttemptRow[] = data ?? [];
    if (finished.some((a) => a.question_ids?.includes(questionId))) return true;
    if (await mockExamHas(admin, mockIdsOf(finished), questionId)) return true;
  }
  return false;
}
