/**
 * Server-graded lesson practice (Geografiya package C).
 *
 * Grading contract
 * - Keys live only in the database (question_keys). The bundle carries stems and options.
 * - One submission = one exam_attempts row (exam_id_text of the lesson, e.g. 'lesson:C:M6-D5').
 *   The attempt id is generated on the client and saved with the answers BEFORE any request,
 *   so a retry after a network failure reuses the same attempt: check-answer returns the
 *   already saved result instead of grading a second attempt.
 * - A failed check never counts as a wrong answer: answers stay saved and the caller offers a retry.
 */
import { supabase } from './supabase';
import { GEOGRAFIYA_COURSE_ID } from './courses';

export const PASS_PERCENT = 70;
export const OPTION_CODES = ['A', 'B', 'C', 'D'] as const;
export const DRAFT_PREFIX = 'nur_geo_practice_';

/** What a submission is about: the lesson's attempt id and the exact question set. */
export interface PracticeTarget {
  examIdText: string;
  questionIds: string[];
}

export interface PracticeReviewItem {
  questionId: string;
  userIndex: number | null;
  correctIndex: number | null;
  isCorrect: boolean;
  explanation: string;
}

export interface PracticeResult {
  attemptId: string;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  finishedAt: string;
  review: PracticeReviewItem[];
}

export interface PracticeDraft {
  attemptId: string;
  answers: Record<string, string>; // question id -> option code
  attemptCreated: boolean;
}

/** Retryable: the answers are kept and the same attempt is resent. */
export class PracticeUnavailableError extends Error {
  readonly retryable = true;
}

/* ───────────── Local draft: answers survive reloads and failed checks ───────────── */

function draftKey(userId: string, lessonId: string): string {
  return `${DRAFT_PREFIX}${userId}_${lessonId}`;
}

export function readDraft(userId: string, lessonId: string): PracticeDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(userId, lessonId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PracticeDraft;
    return typeof parsed?.attemptId === 'string' && parsed.answers ? parsed : null;
  } catch {
    return null;
  }
}

export function writeDraft(userId: string, lessonId: string, draft: PracticeDraft): void {
  try {
    localStorage.setItem(draftKey(userId, lessonId), JSON.stringify(draft));
  } catch {
    // Storage blocked (private mode): the draft lives in React state only.
  }
}

export function clearDraft(userId: string, lessonId: string): void {
  try {
    localStorage.removeItem(draftKey(userId, lessonId));
  } catch {
    // ignore
  }
}

export function newDraft(answers: Record<string, string> = {}): PracticeDraft {
  return { attemptId: crypto.randomUUID(), answers, attemptCreated: false };
}

/* ───────────── Server calls ───────────── */

type DbError = { code?: string; message: string } | null;
type InvokeResult = { data: unknown; error: unknown };

/** Server boundary; tests pass fakes so nothing reaches a network. */
export interface PracticeTransport {
  insertAttempt: (row: Record<string, unknown>) => Promise<{ error: DbError }>;
  invokeCheck: (body: Record<string, unknown>) => Promise<InvokeResult>;
}

export const supabaseTransport: PracticeTransport = {
  insertAttempt: async (row) => {
    const { error } = await supabase.from('exam_attempts').insert(row);
    return { error };
  },
  invokeCheck: (body) => supabase.functions.invoke('check-answer', { body }),
};

function isNetworkLike(message: string | undefined): boolean {
  return /fetch|network|load failed|timeout|aborted/i.test(message ?? '');
}

async function ensureAttempt(t: PracticeTransport, userId: string, draft: PracticeDraft, target: PracticeTarget): Promise<void> {
  if (draft.attemptCreated) return;
  const { error } = await t.insertAttempt({
    id: draft.attemptId,
    user_id: userId,
    course_id: GEOGRAFIYA_COURSE_ID,
    exam_id_text: target.examIdText,
    question_ids: target.questionIds,
  });
  // 23505: the row was created by an earlier request whose response was lost.
  if (error && error.code !== '23505') {
    if (!error.code || isNetworkLike(error.message)) {
      throw new PracticeUnavailableError('Urinishni boshlab bo‘lmadi: aloqa yo‘q.');
    }
    throw new Error(`Urinishni boshlab bo‘lmadi: ${error.message}`);
  }
}

export interface ReviewRow {
  question_id: string;
  user_answer: unknown;
  correct_answer: unknown;
  is_correct: boolean;
  explanation?: string;
}

function toIndex(value: unknown): number | null {
  const n = Number(value);
  return value !== null && value !== undefined && value !== '' && Number.isInteger(n) ? n : null;
}

export function resultFromReview(attemptId: string, finishedAt: string, rows: ReviewRow[]): PracticeResult {
  const review = rows.map((r) => ({
    questionId: r.question_id,
    userIndex: toIndex(r.user_answer),
    correctIndex: toIndex(r.correct_answer),
    isCorrect: Boolean(r.is_correct),
    explanation: r.explanation ?? '',
  }));
  const correct = review.filter((r) => r.isCorrect).length;
  const total = review.length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { attemptId, correct, total, percent, passed: percent >= PASS_PERCENT, finishedAt, review };
}

async function httpStatusOf(error: unknown): Promise<number | null> {
  const ctx = (error as { context?: unknown })?.context;
  return ctx instanceof Response ? ctx.status : null;
}

async function gradeOnServer(t: PracticeTransport, draft: PracticeDraft, questionIds: string[]) {
  const batch = questionIds.map((id) => ({
    question_id: id,
    user_answer: OPTION_CODES.indexOf(draft.answers[id] as (typeof OPTION_CODES)[number]),
  }));
  const { data, error } = await t.invokeCheck({ exam_attempt_id: draft.attemptId, batch });
  if (error) {
    const status = await httpStatusOf(error);
    if (status === null || status >= 500) {
      throw new PracticeUnavailableError('Javoblarni tekshirish xizmati hozir javob bermadi.');
    }
    throw new Error(`Tekshiruv rad etildi (${status}).`);
  }
  return data as { answers_review?: ReviewRow[]; finished_at?: string; total_score?: number | null; already_completed?: boolean };
}

/**
 * Grades the saved draft. Returns the server result (also when an earlier, lost
 * request already graded this attempt). Throws PracticeUnavailableError to retry.
 */
export async function submitPractice(
  userId: string,
  target: PracticeTarget,
  draft: PracticeDraft,
  onDraftChange: (d: PracticeDraft) => void,
  transport: PracticeTransport = supabaseTransport
): Promise<PracticeResult> {
  const { questionIds } = target;
  if (questionIds.length === 0 || questionIds.some((id) => !draft.answers[id])) throw new Error('Barcha savollarga javob bering.');

  await ensureAttempt(transport, userId, draft, target);
  const created = { ...draft, attemptCreated: true };
  onDraftChange(created);

  const data = await gradeOnServer(transport, created, questionIds);
  if (data?.already_completed && (data.total_score === null || !data.answers_review)) {
    // Auto-closed as expired without grading (left pending > course duration): never graded,
    // so start a fresh attempt with the same answers.
    const fresh = newDraft(created.answers);
    onDraftChange(fresh);
    return submitPractice(userId, target, fresh, onDraftChange, transport);
  }
  if (!data?.answers_review) throw new PracticeUnavailableError('Server natijani qaytarmadi.');
  return resultFromReview(created.attemptId, data.finished_at ?? new Date().toISOString(), data.answers_review);
}

/** Splits the server explanation into the key rationale and per-option notes ("B: ..."). */
export function splitExplanation(text: string): { rationale: string; byOption: Record<string, string> } {
  const byOption: Record<string, string> = {};
  const rest: string[] = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^([A-D]):\s*(.+)$/);
    if (m) byOption[m[1]] = m[2];
    else if (line.trim()) rest.push(line.trim());
  }
  return { rationale: rest.join(' '), byOption };
}

