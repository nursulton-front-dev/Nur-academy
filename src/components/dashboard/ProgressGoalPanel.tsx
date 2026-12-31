import React from 'react';
import Meter from '../app/Meter';

interface ProgressGoalPanelProps {
  percent: number;
  completedLessons: number;
  totalLessons: number;
  /** null while loading; undefined when the weekly count could not be read. */
  weeklyDone: number | null | undefined;
  weeklyGoal: number;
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
    <section aria-label="Progress va haftalik maqsad" className="rounded-lg border border-border-card bg-surface divide-y divide-border-card">
      <div className="p-5 sm:p-6 space-y-3">
        <h2 className="text-[15px] font-semibold text-text-secondary">Kurs progressi</h2>
        <div className="flex items-end justify-between gap-3">
          <p className="font-display text-6xl font-bold leading-none text-text-primary tabular-nums">{percent}%</p>
          <p className="text-sm font-semibold text-text-secondary text-right tabular-nums">
            {completedLessons} / {totalLessons} dars yakunlandi
          </p>
        </div>
        <Meter value={percent} label="Kurs progressi" />
      </div>

      <div className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-text-secondary">Haftalik maqsad</h2>
        </div>
        {weeklyDone === null ? (
          <div className="h-12 rounded-lg bg-surface-hover animate-pulse" aria-label="Yuklanmoqda" />
        ) : weeklyDone === undefined ? (
          <p className="text-sm text-text-secondary">Bu haftalik natijani yuklab boʻlmadi. Sahifani keyinroq yangilang.</p>
        ) : (
          <>
            <p className="text-sm text-text-primary">
              <span className="font-display text-3xl font-bold tabular-nums">{Math.min(weeklyDone, weeklyGoal)}</span>
              <span className="text-text-secondary font-semibold"> / {weeklyGoal} dars bu hafta</span>
            </p>
            <Meter value={weeklyPercent} label="Haftalik maqsad" />
            <p className="text-sm text-text-secondary">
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
