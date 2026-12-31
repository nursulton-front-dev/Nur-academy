/** What every AI function shares: request plumbing, sign-in, the Pro gate and the daily limit. */
import { readAiConfig, type AiConfig } from './provider.ts';

// deno-lint-ignore no-explicit-any
type Client = any;

let createSupabaseClient: ((url: string, key: string, opts?: unknown) => Client) | null = null;
try {
  // @ts-ignore: resolved by Deno only; Node tests inject their own client
  const sb = await import('https://esm.sh/@supabase/supabase-js@2');
  createSupabaseClient = sb.createClient;
} catch {
  // Provided via dependency injection in tests
}

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export interface AiDeps {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseServiceKey?: string;
  groqApiKey?: string;
  ai?: AiConfig;
  fetchFn?: typeof fetch;
  // deno-lint-ignore no-explicit-any
  createClient?: (url: string, key: string, opts?: any) => Client;
  // deno-lint-ignore no-explicit-any
  userOverride?: any;
  now?: () => Date;
}

function readEnv(key: string): string {
  // deno-lint-ignore no-explicit-any
  const denoEnv = (globalThis as any).Deno?.env;
  if (denoEnv) return denoEnv.get(key) ?? '';
  return typeof process !== 'undefined' ? process.env[key] ?? '' : '';
}

export interface AiSession {
  userId: string;
  isPro: boolean;
  isAdmin: boolean;
  xp: number;
  /** Acts as the learner: row-level security applies. */
  asUser: Client;
  /** Service role. Never returns its raw rows to the browser. */
  admin: Client;
  ai: AiConfig;
  fetchFn: typeof fetch;
  now: Date;
}

/** Signs the caller in from the JWT and loads the tier from the database, never from the request. */
export async function openSession(req: Request, deps?: AiDeps): Promise<AiSession | Response> {
  const url = deps?.supabaseUrl || readEnv('SUPABASE_URL');
  const factory = deps?.createClient || createSupabaseClient;
  if (!factory) throw new Error('Supabase client is not available');

  const asUser = factory(url, deps?.supabaseAnonKey || readEnv('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const admin = factory(url, deps?.supabaseServiceKey || readEnv('SUPABASE_SERVICE_ROLE_KEY'));

  let user = deps?.userOverride;
  if (!user) {
    const { data, error } = await asUser.auth.getUser();
    if (error || !data?.user) return json({ error: 'Avtorizatsiyadan oʻtilmagan (Unauthorized)' }, 401);
    user = data.user;
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('subscription_tier, is_admin, xp')
    .eq('id', user.id)
    .maybeSingle();

  const ai = deps?.ai ?? readAiConfig(readEnv);
  if (deps?.groqApiKey) ai.apiKey = deps.groqApiKey;
  return {
    userId: user.id,
    isPro: profile?.subscription_tier === 'pro',
    isAdmin: Boolean(profile?.is_admin),
    xp: Number(profile?.xp ?? 0),
    asUser,
    admin,
    ai,
    fetchFn: deps?.fetchFn ?? fetch,
    now: deps?.now?.() ?? new Date(),
  };
}

export function lockedResponse(status = 403): Response {
  return json({ error: 'AI Mentor faqat Pro tarif foydalanuvchilari uchun mavjud', locked: true }, status);
}

export type AiTask = 'hint' | 'explanation' | 'daily_plan' | 'ask';

/** Model calls per learner per day (Tashkent time). Answers served from the cache are not counted. */
export const DAILY_LIMITS: Record<AiTask, number> = { hint: 60, explanation: 60, daily_plan: 5, ask: 30 };

export type Reservation =
  | { ok: true; id: string; remaining: number }
  | { ok: false; reason: 'limit' | 'unavailable' };

/**
 * Books one model call before it is made. Counting and booking happen in one database function
 * under a lock, so parallel requests cannot pass the limit. If the journal is unreachable
 * (e.g. the migration is not applied yet) no model is called: the learner gets the no-model text.
 */
export async function reserveCall(
  session: AiSession,
  call: { task: AiTask; courseId?: string | null; questionId?: string | null; lessonId?: string | null; promptVersion: string },
): Promise<Reservation> {
  try {
    const { data, error } = await session.admin.rpc('ai_reserve_call', {
      p_user: session.userId,
      p_task: call.task,
      p_limit: DAILY_LIMITS[call.task],
      p_course: call.courseId ?? null,
      p_question: call.questionId ?? null,
      p_lesson: call.lessonId ?? null,
      p_prompt_version: call.promptVersion,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.request_id) return { ok: false, reason: 'limit' };
    return { ok: true, id: row.request_id, remaining: Number(row.remaining ?? 0) };
  } catch (err) {
    console.error('[ai] journal unavailable, model call skipped:', (err as Error)?.message ?? err);
    return { ok: false, reason: 'unavailable' };
  }
}

export type CallOutcome = 'answered' | 'not_in_lesson' | 'guard_rejected' | 'model_failed';

/** Closes the journal row. The journal holds sizes and outcomes, never the texts. */
export async function closeCall(
  session: AiSession,
  id: string,
  outcome: { status: CallOutcome; detail?: string; model?: string; inputTokens?: number; outputTokens?: number; startedAt: number },
): Promise<void> {
  try {
    const { error } = await session.admin
      .from('ai_requests')
      .update({
        status: outcome.status,
        detail: outcome.detail?.slice(0, 200) ?? null,
        model: outcome.model ?? session.ai.model,
        input_tokens: outcome.inputTokens ?? 0,
        output_tokens: outcome.outputTokens ?? 0,
        latency_ms: Date.now() - outcome.startedAt,
      })
      .eq('id', id);
    if (error) throw error;
  } catch (err) {
    console.error('[ai] journal update failed:', (err as Error)?.message ?? err);
  }
}

/** Calendar date in Tashkent (UTC+5, no daylight saving). */
export function tashkentDate(now: Date): string {
  return new Date(now.getTime() + 5 * 3_600_000).toISOString().slice(0, 10);
}

/** Serves the handler in Deno; does nothing in Node, where tests call it directly. */
export function serveAi(handler: (req: Request) => Promise<Response>): void {
  // deno-lint-ignore no-explicit-any
  const deno = (globalThis as any).Deno;
  if (deno?.serve) deno.serve((req: Request) => handler(req));
}

/** Wraps a handler: CORS preflight and an error answer that never carries internals to the browser. */
export async function guarded(name: string, req: Request, run: () => Promise<Response>): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    return await run();
  } catch (err) {
    console.error(`[${name}]`, err);
    return json({ error: 'AI Mentor hozir javob bera olmayapti' }, 500);
  }
}
