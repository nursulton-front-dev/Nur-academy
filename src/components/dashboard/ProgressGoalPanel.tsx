import React from 'react';
import { CalendarCheck } from 'lucide-react';

interface ProgressGoalPanelProps {
  percent: number;
  completedLessons: number;
  totalLessons: number;
  /** null while loading; undefined when the weekly count could not be read. */
  weeklyDone: number | null | undefined;
  weeklyGoal: number;
}

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div
      className="h-2.5 w-full rounded-full bg-progress-track overflow-hidden"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div className="h-full rounded-full bg-progress transition-[width] duration-700" style={{ width: `${value}%` }} />
    </div>
  );
}

/** Course progress + weekly lesson goal, shown beside the next lesson. */
export default function ProgressGoalPanel({
  percent,
  completedLessons,
  totalLessons,
  weeklyDone,
  weeklyGoal,
}: ProgressGoalPanelProps) {
  const weeklyPercent =
    typeof weeklyDone === 'number' ? Math.min(100, Math.round((weeklyDone / weeklyGoal) * 100)) : 0;

  return (
    <section aria-label="Progress va haftalik maqsad" className="rounded-2xl border border-border-card bg-surface divide-y divide-border-card">
      <div className="p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-semibold text-text-secondary">Kurs progressi</h2>
        <div className="flex items-end justify-between gap-3">
          <p className="text-4xl font-extrabold tracking-tight text-progress tabular-nums">{percent}%</p>
          <p className="text-xs font-semibold text-text-secondary text-right tabular-nums">
            {completedLessons} / {totalLessons} dars yakunlandi
          </p>
        </div>
        <Bar value={percent} label="Kurs progressi" />
      </div>

      <div className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-text-secondary">Haftalik maqsad</h2>
          <CalendarCheck className="w-4 h-4 text-progress" aria-hidden />
        </div>
        {weeklyDone === null ? (
          <div className="h-12 rounded-lg bg-surface-hover animate-pulse" aria-label="Yuklanmoqda" />
        ) : weeklyDone === undefined ? (
          <p className="text-sm text-text-secondary">Bu haftalik natijani yuklab boʻlmadi. Sahifani keyinroq yangilang.</p>
        ) : (
          <>
            <p className="text-sm text-text-primary">
              <span className="text-2xl font-extrabold tabular-nums">{Math.min(weeklyDone, weeklyGoal)}</span>
              <span className="text-text-secondary font-semibold"> / {weeklyGoal} dars bu hafta</span>
            </p>
            <Bar value={weeklyPercent} label="Haftalik maqsad" />
            <p className="text-xs text-text-secondary">
              {weeklyDone >= weeklyGoal
                ? 'Haftalik maqsad bajarildi.'
                : `Maqsadgacha ${weeklyGoal - weeklyDone} ta dars qoldi. Hafta dushanba kuni yangilanadi.`}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
