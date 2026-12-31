/**
 * The only place that talks to a language model. Any OpenAI-compatible chat endpoint works;
 * switching provider or model is a matter of secrets, not code:
 *   AI_API_KEY (or the older GROQ_API_KEY), AI_BASE_URL, AI_MODEL
 */
export const DEFAULT_BASE_URL = 'https://api.groq.com/openai/v1';
/** llama-3.3-70b-versatile, used before, was shut down for self-serve accounts on 2026-08-16. */
export const DEFAULT_MODEL = 'openai/gpt-oss-120b';

export interface AiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface CompletionRequest {
  messages: ChatMessage[];
  /** Tokens for the visible answer; room for the model's reasoning is added on top. */
  maxTokens: number;
  temperature?: number;
}

export type CompletionResult =
  | { ok: true; text: string; model: string; inputTokens: number; outputTokens: number }
  | { ok: false; reason: 'no_key' | 'timeout' | 'rejected' | 'unavailable' | 'empty'; detail?: string };

export function readAiConfig(env: (key: string) => string): AiConfig {
  return {
    apiKey: env('AI_API_KEY') || env('GROQ_API_KEY'),
    baseUrl: (env('AI_BASE_URL') || DEFAULT_BASE_URL).replace(/\/+$/, ''),
    model: env('AI_MODEL') || DEFAULT_MODEL,
  };
}

const ATTEMPT_TIMEOUT_MS = 8000;
/** The page gives up after 15 s, so everything here has to end before that. */
const TOTAL_BUDGET_MS = 12000;
const REASONING_ROOM = 700;

export async function complete(
  config: AiConfig,
  request: CompletionRequest,
  fetchFn: typeof fetch = fetch,
): Promise<CompletionResult> {
  if (!config.apiKey) return { ok: false, reason: 'no_key' };

  const reasons = config.model.includes('gpt-oss');
  const body = JSON.stringify({
    model: config.model,
    messages: request.messages,
    temperature: request.temperature ?? 0.4,
    max_completion_tokens: request.maxTokens + (reasons ? REASONING_ROOM : 0),
    ...(reasons ? { reasoning_effort: 'low', include_reasoning: false } : {}),
  });

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let last: CompletionResult = { ok: false, reason: 'unavailable' };

  for (let attempt = 0; attempt < 2; attempt++) {
    const left = deadline - Date.now();
    if (left < 1500) break;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(ATTEMPT_TIMEOUT_MS, left));
    try {
      const res = await fetchFn(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
        body,
        signal: controller.signal,
      });
      if (!res.ok) {
        const detail = `${res.status} ${(await res.text()).slice(0, 300)}`;
        console.error(`[ai] ${config.model}: ${detail}`);
        // A wrong key, a retired model or a bad request will not improve on retry.
        if (res.status !== 429 && res.status < 500) return { ok: false, reason: 'rejected', detail };
        last = { ok: false, reason: 'unavailable', detail };
      } else {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) {
          return {
            ok: true,
            text,
            model: config.model,
            inputTokens: data?.usage?.prompt_tokens ?? 0,
            outputTokens: data?.usage?.completion_tokens ?? 0,
          };
        }
        last = { ok: false, reason: 'empty' };
      }
    } catch (err) {
      const timedOut = (err as { name?: string })?.name === 'AbortError';
      console.error(`[ai] attempt ${attempt + 1} failed:`, timedOut ? 'timeout' : err);
      last = { ok: false, reason: timedOut ? 'timeout' : 'unavailable' };
    } finally {
      clearTimeout(timer);
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 500));
  }
  return last;
}
