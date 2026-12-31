import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, AlertCircle, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ATTESTATSIYA_SLUG, coursePath } from '../lib/courses';
import { hasMentorAccess } from '../lib/mentorService';
import ReportAnswer from './mentor/ReportAnswer';

type MentorMode = 'hint' | 'explanation';
/** Who wrote the text: the model, the course author, or the ready-made hint of the section. */
type MentorSource = 'ai' | 'author' | 'section';

interface AIMentorBlockProps {
  questionId: string;
  /** -1 when the question was left blank or the answer was typed. */
  userAnswerIndex: number;
  mode?: MentorMode;
}

type FetchState = 'loading' | 'ready' | 'error' | 'hidden' | 'locked';

function AvatarCircle() {
  return (
    <img src="/brand/mentor.svg" alt="" className="h-9 w-9 shrink-0" />
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-0.5">
      <span className="animate-[dotPulse_1.2s_infinite_0s]">.</span>
      <span className="animate-[dotPulse_1.2s_infinite_0.4s]">.</span>
      <span className="animate-[dotPulse_1.2s_infinite_0.8s]">.</span>
    </span>
  );
}

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex items-start gap-3">
      <AvatarCircle />
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-warning-amber" />
          <span className="text-sm font-semibold text-text-primary">AI Mentor hozir javob bera olmayapti</span>
        </div>
        <p className="text-xs text-text-secondary">
          Internet aloqasini tekshiring yoki keyinroq qayta urinib ko‘ring.
        </p>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-blue hover:underline cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          Qayta urinish
        </button>
      </div>
    </div>
  );
}

export function AIMentorBlock({ questionId, userAnswerIndex, mode = 'explanation' }: AIMentorBlockProps) {
  const { user } = useAuth();
  const { slug } = useParams<{ slug: string }>();
  const [state, setState] = useState<FetchState>('loading');
  const [explanation, setExplanation] = useState('');
  const [displayed, setDisplayed] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cached, setCached] = useState(false);
  const [source, setSource] = useState<MentorSource>('ai');
  const [requestId, setRequestId] = useState<string | null>(null);
  // The server answers with a hint while the answer is still closed to this learner.
  const [servedMode, setServedMode] = useState<MentorMode>(mode);
  const isHint = servedMode === 'hint';
  const [reloadKey, setReloadKey] = useState(0); // bumped by the manual retry button

  /* Typewriter effect */
  useEffect(() => {
    if (!explanation) return;
    if (cached) {
      setDisplayed(explanation);
      return;
    }
    setIsTyping(true);
    let i = 0;
    const interval = setInterval(() => {
      if (i < explanation.length) {
        setDisplayed(explanation.slice(0, i + 1));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [explanation, cached]);

  /* Fetch explanation — at most MAX_ATTEMPTS tries, then stop. One bounded run
     per (question, answer, mode, manual reload); a cancelled flag prevents any
     post-unmount/stale invocation. No recursive setTimeout → no request storm. */
  useEffect(() => {
    let cancelled = false;
    const MAX_ATTEMPTS = 2;

    async function run() {
      setState('loading');
      setDisplayed('');
      setIsTyping(false);
      setServedMode(mode);

      // AI Mentor is a Pro-only feature. Free or signed-out users never trigger
      // the explanation — they get an upgrade teaser instead.
      if (!user) {
        if (!cancelled) setState('locked');
        return;
      }
      const open = await hasMentorAccess(user.id);
      if (cancelled) return;
      if (!open) {
        setState('locked');
        return;
      }

      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
          const { data, error } = await supabase.functions.invoke('explain-mistake', {
            body: { question_id: questionId, user_answer_index: userAnswerIndex, mode },
          });
          if (cancelled) return;
          if (error) throw error;

          const reply = (data ?? {}) as {
            explanation?: string | null;
            cached?: boolean;
            mode?: MentorMode;
            source?: MentorSource;
            request_id?: string;
          };
          const text = reply.explanation?.trim();
          if (!text) {
            setState('hidden');
            return;
          }
          setExplanation(text);
          setCached(reply.cached ?? false);
          setServedMode(reply.mode ?? mode);
          setSource(reply.source ?? 'ai');
          setRequestId(reply.request_id ?? null);
          setState('ready');
          return; // success — stop
        } catch (err) {
          if (cancelled) return;
          if (attempt >= MAX_ATTEMPTS) {
            // Give up quietly (e.g. function not deployed → 404). Single warn, no spam.
            console.warn('AIMentorBlock: explain-mistake unavailable, showing fallback.');
            setState('error');
            return;
          }
          // One short backoff before the single retry.
          await new Promise((r) => setTimeout(r, 1200));
          if (cancelled) return;
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [questionId, userAnswerIndex, mode, reloadKey, user]);

  if (state === 'hidden') return null;

  if (state === 'locked') {
    return (
      <div className="rounded-lg border border-border-card p-5 bg-surface text-text-primary ">
        <div className="flex items-start gap-3.5">
          <div
            className="w-9 h-9 rounded-md flex items-center justify-center shrink-0 tint-accent-blue text-accent-blue"
          >
            <Lock className="w-4.5 h-4.5" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-display font-bold text-text-primary">AI Mentor tushuntirishi</span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              {isHint
                ? 'Shaxsiy maslahat va xatolaringiz tahlili Pro tarifda ochiladi.'
                : 'Xatongizni AI Mentor batafsil tushuntirib beradi — Pro tarifda.'}
            </p>
            <div className="pt-1">
              <Link
                to={coursePath(slug ?? ATTESTATSIYA_SLUG, 'obuna')}
                className="inline-flex items-center gap-1.5 bg-accent-blue hover:bg-accent-hover text-accent-ink px-4 py-2 rounded-md text-xs font-bold transition-colors "
              >
                <span>Pro tarifga o‘tish</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-accent-blue/20 p-4 sm:p-5 tint-accent-blue text-text-primary transition-colors duration-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <AvatarCircle />
          <span className="text-base font-semibold text-text-primary">
            {source === 'author' ? 'Muallif izohi' : isHint ? 'Maslahat' : 'AI Mentor tushuntirishi'}
          </span>
        </div>
      </div>

      {/* Body */}
      {state === 'loading' ? (
        <div className="space-y-3">
          <p className="text-xs font-medium text-text-secondary">
            AI Mentor o‘ylamoqda<TypingDots />
          </p>
          <div className="space-y-2" aria-hidden>
            <div className="h-2.5 rounded-full bg-border-card animate-pulse w-full" />
            <div className="h-2.5 rounded-full bg-border-card animate-pulse w-3/4" />
            <div className="h-2.5 rounded-full bg-border-card animate-pulse w-1/2" />
          </div>
        </div>
      ) : state === 'error' ? (
        <ErrorFallback onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <p className="max-w-[70ch] text-[15px] leading-relaxed text-text-primary whitespace-pre-line">
          {displayed}
          {isTyping && (
            <span className="inline-block w-[2px] h-[14px] bg-accent-blue ml-0.5 align-middle animate-pulse" />
          )}
        </p>
      )}
      {state === 'ready' && !isTyping && source === 'ai' && requestId && (
        <div className="mt-3">
          <ReportAnswer requestId={requestId} question={`Savol ${questionId}`} answer={explanation} />
        </div>
      )}
    </div>
  );
}

export default AIMentorBlock;
