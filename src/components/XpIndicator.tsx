import React, { useCallback, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Flame, TrendingUp, ArrowRight } from 'lucide-react';
import type { XpEventType } from '../lib/xpService';
import { useXpProfile } from '../hooks/useXpProfile';
import { useDismissable } from '../hooks/useDismissable';
import { useCourseContext } from '../contexts/CourseContext';
import { ATTESTATSIYA_SLUG, coursePath } from '../lib/courses';

const EVENT_LABELS: Record<XpEventType, string> = {
  correct_answer: 'Toʻgʻri javob',
  quiz_complete: 'Test yakunlandi',
  mock_complete: 'Mock imtihon yakunlandi',
  diagnostic_complete: 'Diagnostika yakunlandi',
  streak_bonus: 'Seriya bonusi',
};

function relativeTime(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'hozirgina';
  if (min < 60) return `${min} daqiqa oldin`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} soat oldin`;
  return `${Math.floor(hours / 24)} kun oldin`;
}

/**
 * Level / XP badge with a progress panel. The panel is closed by default,
 * opens from the level button and closes on Escape, outside click or a second
 * click on the button.
 */
export default function XpIndicator() {
  const { profile, events, xpToNextLevel, levelPercent } = useXpProfile(5);
  const course = useCourseContext();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismissable(open, close, containerRef, buttonRef);

  if (!profile) return null;

  const { xp, level, next_level_xp, streak_days } = profile;
  const resultsHref = coursePath(course?.slug || ATTESTATSIYA_SLUG, 'natija');

  return (
    <div ref={containerRef} className="relative na-sans">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${level}-daraja, ${xp} XP. Progress panelini ${open ? 'yopish' : 'ochish'}`}
        className="flex items-center gap-1.5 rounded-full cursor-pointer"
      >
        <span
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full pl-2 pr-2.5 py-1.5 text-xs font-bold transition-colors ${
            open ? 'bg-progress text-white dark:text-slate-950' : 'bg-progress-soft text-progress-strong'
          }`}
        >
          <Zap className="w-3.5 h-3.5" aria-hidden />
          Lv.{level}
          <span className={open ? 'font-semibold opacity-90' : 'font-semibold text-text-secondary'}>· {xp} XP</span>
        </span>
        {streak_days > 0 && (
          <span className="hidden sm:inline-flex items-center gap-0.5 bg-orange-500/10 text-orange-700 dark:text-orange-400 rounded-full px-2 py-1.5 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" aria-hidden />
            {streak_days}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="XP va daraja"
          className="absolute right-0 mt-2.5 w-[min(20rem,calc(100vw-2rem))] bg-surface border border-border-card rounded-2xl shadow-[0_18px_40px_-12px_rgba(21,40,39,0.25)] z-50 p-4 text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-progress-soft flex items-center justify-center">
                <Zap className="w-5 h-5 text-progress" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-extrabold text-text-primary leading-none">{level}-daraja</p>
                <p className="text-[11px] text-text-secondary mt-1">Jami {xp} XP</p>
              </div>
            </div>
            {streak_days > 0 && (
              <span className="inline-flex items-center gap-1 bg-orange-500/10 text-orange-700 dark:text-orange-400 rounded-full px-2.5 py-1 text-xs font-bold">
                <Flame className="w-3.5 h-3.5" aria-hidden />
                {streak_days} kunlik seriya
              </span>
            )}
          </div>

          <div className="space-y-1.5 mb-3">
            <div className="flex justify-between text-[11px] font-semibold text-text-secondary">
              <span>{level + 1}-darajagacha {xpToNextLevel} XP qoldi</span>
              <span className="tabular-nums">{xp}/{next_level_xp} XP</span>
            </div>
            <div
              className="w-full h-2 bg-progress-track rounded-full overflow-hidden"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={levelPercent}
              aria-label="Keyingi darajagacha"
            >
              <div className="h-full rounded-full bg-progress transition-[width] duration-500" style={{ width: `${levelPercent}%` }} />
            </div>
          </div>

          <div className="border-t border-border-card pt-2.5 space-y-1.5">
            <p className="text-sm font-semibold text-text-secondary">Soʻnggi XP</p>
            {events.length === 0 ? (
              <p className="text-xs text-text-secondary">Hali XP harakatlari yoʻq.</p>
            ) : (
              <ul className="space-y-1.5">
                {events.map((ev) => (
                  <li key={ev.id} className="flex items-center gap-2 text-[11px]">
                    <TrendingUp className="w-3 h-3 text-progress shrink-0" aria-hidden />
                    <span className="font-bold text-progress-strong tabular-nums">+{ev.xp_amount} XP</span>
                    <span className="text-text-primary truncate">{EVENT_LABELS[ev.event_type] ?? ev.event_type}</span>
                    <span className="text-text-secondary ml-auto shrink-0">{relativeTime(ev.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            to={resultsHref}
            onClick={close}
            className="mt-3 flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold text-progress hover:text-progress-strong hover:bg-progress-soft transition-colors"
          >
            Natija va tahlil <ArrowRight className="w-3.5 h-3.5" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
