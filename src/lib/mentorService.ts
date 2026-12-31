import { supabase } from './supabase';

/** Matches MAX_QUESTION in supabase/functions/ask-mentor. */
export const MENTOR_QUESTION_MAX = 500;

export interface MentorTurn {
  role: 'user' | 'mentor';
  text: string;
  /** Mentor turns only: titles of the lesson passages the answer comes from. */
  sources?: string[];
  /** false: the lesson has no answer, `text` says so. */
  grounded?: boolean;
  requestId?: string;
}

export type MentorErrorCode = 'locked' | 'limit' | 'exam_running' | 'no_lesson' | 'not_ready' | 'bad_question' | 'unavailable';

export class MentorError extends Error {
  code: MentorErrorCode;
  constructor(code: MentorErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

const UNAVAILABLE = 'AI Mentor hozir javob bera olmayapti. Birozdan keyin qayta urinib koʻring.';

/** Edge functions answer refusals with a status and { code, error }; supabase-js keeps the Response in error.context. */
async function toMentorError(error: unknown): Promise<MentorError> {
  const response = (error as { context?: unknown })?.context;
  if (response instanceof Response) {
    const body = await response.json().catch(() => null);
    if (body?.locked) return new MentorError('locked', body.error);
    if (body?.code) return new MentorError(body.code, body.error ?? UNAVAILABLE);
  }
  return new MentorError('unavailable', UNAVAILABLE);
}

export async function askMentor(input: {
  courseId: string;
  lessonId: string;
  question: string;
  history: MentorTurn[];
}): Promise<{ turn: MentorTurn; remaining: number | null }> {
  const { data, error } = await supabase.functions.invoke('ask-mentor', {
    body: {
      course_id: input.courseId,
      lesson_id: input.lessonId,
      question: input.question,
      history: input.history.slice(-4).map(({ role, text }) => ({ role, text })),
    },
  });
  if (error) throw await toMentorError(error);
  if (!data?.answer) throw new MentorError('unavailable', UNAVAILABLE);
  return {
    turn: { role: 'mentor', text: data.answer, sources: data.sources ?? [], grounded: data.grounded !== false, requestId: data.request_id },
    remaining: typeof data.remaining === 'number' ? data.remaining : null,
  };
}

/** Sends a wrong answer to the authors together with its text. Returns false when it was not stored. */
export async function reportMentorAnswer(requestId: string, question: string, answer: string): Promise<boolean> {
  const { error } = await supabase.rpc('ai_send_feedback', {
    p_request: requestId,
    p_helpful: false,
    p_question: question,
    p_answer: answer,
  });
  if (error) console.error('[mentor] report failed:', error.message);
  return !error;
}

export async function hasMentorAccess(userId: string): Promise<boolean> {
  const { data } = await supabase.from('profiles').select('subscription_tier, is_admin').eq('id', userId).maybeSingle();
  return data?.subscription_tier === 'pro' || data?.is_admin === true;
}
