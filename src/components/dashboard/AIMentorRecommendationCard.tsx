import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { coursePath } from '../../lib/courses';
import { textAction } from '../app/actionStyles';

interface ActionLink {
  label: string;
  href: string;
}

type MentorState =
  | { kind: 'loading' }
  | { kind: 'locked' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; text: string; links: ActionLink[] };

/** A hung edge function must not leave a spinner on screen forever. */
const MENTOR_TIMEOUT_MS = 15000;

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('timeout')), ms);
    Promise.resolve(promise).then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isSafeInternalHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

interface AIMentorRecommendationCardProps {
  slug: string;
  courseId: string;
  currentLessonId?: string;
}

/**
 * AI Mentor block. The loading indicator is shown only while a request is in
 * flight; it always resolves to a recommendation, a Pro lock, or a clear error.
 */
export default function AIMentorRecommendationCard({ slug, courseId, currentLessonId }: AIMentorRecommendationCardProps) {
  const { user } = useAuth();
  const [state, setState] = useState<MentorState>({ kind: 'loading' });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    const settle = (next: MentorState) => {
      if (id === requestId.current) setState(next);
    };

    if (!user) {
      settle({ kind: 'locked' });
      return;
    }
    settle({ kind: 'loading' });
    try {
      const { data: profile } = await withTimeout(
        supabase.from('profiles').select('subscription_tier').eq('id', user.id).maybeSingle(),
        MENTOR_TIMEOUT_MS
      );
      if ((profile?.subscription_tier as string | undefined) !== 'pro') {
        settle({ kind: 'locked' });
        return;
      }

      const { data, error } = await withTimeout(
        supabase.functions.invoke('daily-recommendation', {
          body: { course_id: courseId, current_lesson: currentLessonId ?? null },
        }),
        MENTOR_TIMEOUT_MS
      );
      if (error) throw error;

      const payload = (data ?? {}) as { locked?: boolean; recommendation?: string; action_links?: ActionLink[] };
      if (payload.locked) {
        settle({ kind: 'locked' });
        return;
      }
      const text = (payload.recommendation ?? '').trim();
      if (!text) {
        settle({ kind: 'error', message: 'AI Mentor bugun uchun tavsiya tayyorlay olmadi.' });
        return;
      }
      const links = (payload.action_links ?? []).filter((l) => l?.label && isSafeInternalHref(l.href));
      settle({ kind: 'ready', text, links });
    } catch (err) {
      console.error('[AIMentor] failed:', err);
      const timedOut = err instanceof Error && err.message === 'timeout';
      settle({
        kind: 'error',
        message: timedOut
          ? 'AI Mentor javob bermadi. Internet aloqasini tekshirib, qayta urinib koʻring.'
          : 'AI Mentor hozir tavsiya bera olmayapti. Birozdan keyin qayta urinib koʻring.',
      });
    }
  }, [user, courseId, currentLessonId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section aria-labelledby="mentor-heading" aria-busy={state.kind === 'loading'} className="rounded-2xl border border-border-card bg-surface p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-progress-soft flex items-center justify-center shrink-0">
          <img src="/assets/brand/icons/ai_mentor.svg" alt="" className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 id="mentor-heading" className="text-base font-extrabold text-text-primary">AI Mentor tavsiyasi</h2>
          <p className="text-xs text-text-secondary">Natijalaringiz asosida shaxsiy koʻrsatma</p>
        </div>
      </div>

      <div aria-live="polite">
        {state.kind === 'loading' && (
          <p className="flex items-center gap-2 text-sm text-text-secondary">
            <Loader2 className="w-4 h-4 animate-spin text-progress" aria-hidden />
            Tavsiya tayyorlanmoqda…
          </p>
        )}

        {state.kind === 'locked' && (
          <div className="space-y-3">
            <p className="flex items-start gap-2 text-sm text-text-primary leading-relaxed">
              <Lock className="w-4 h-4 mt-0.5 shrink-0 text-text-secondary" aria-hidden />
              AI Mentor diagnostika va test natijalaringizni tahlil qilib, har kuni nimani takrorlashni tavsiya qiladi. Bu imkoniyat Pro tarifida.
            </p>
            <Link to={coursePath(slug, 'obuna')} className={textAction}>
              Pro tarif haqida <ArrowRight className="w-3.5 h-3.5" aria-hidden />
            </Link>
          </div>
        )}

        {state.kind === 'error' && (
          <div role="alert" className="space-y-3">
            <p className="flex items-start gap-2 text-sm text-text-primary leading-relaxed">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-orange-600" aria-hidden />
              {state.message}
            </p>
            <button type="button" onClick={load} className={textAction}>
              <RefreshCw className="w-3.5 h-3.5" aria-hidden />
              Qayta urinish
            </button>
          </div>
        )}

        {state.kind === 'ready' && (
          <div className="space-y-3">
            <p className="text-[15px] leading-relaxed text-text-primary whitespace-pre-line">{state.text}</p>
            {state.links.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {state.links.map((link) => (
                  <Link key={link.href + link.label} to={link.href} className={textAction}>
                    {link.label} <ArrowRight className="w-3.5 h-3.5" aria-hidden />
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
