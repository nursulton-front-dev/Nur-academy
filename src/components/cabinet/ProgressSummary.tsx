import React from 'react';
import { Zap } from 'lucide-react';
import Meter from '../app/Meter';
import type { CourseSummary } from '../../lib/courseSummary';
import { useXpProfile } from '../../hooks/useXpProfile';

export interface SummaryItem {
  id: string;
  title: string;
  summary: CourseSummary | null;
}

/** "Umumiy progress" across all active courses, plus the same XP as the topbar. */
export default function ProgressSummary({ items }: { items: SummaryItem[] }) {
  const { profile } = useXpProfile(0);
  const loaded = items.filter((i): i is SummaryItem & { summary: CourseSummary } => i.summary !== null);
  const completed = loaded.reduce((acc, i) => acc + i.summary.completedLessons, 0);
  const total = loaded.reduce((acc, i) => acc + i.summary.totalLessons, 0);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <section aria-labelledby="summary-heading" className="rounded-lg border border-border-card bg-surface p-6 space-y-5">
      <div className="space-y-3">
        <h2 id="summary-heading" className="text-[15px] font-semibold text-text-secondary">
          Umumiy progress
        </h2>
        <p className="font-display text-6xl font-bold leading-none text-text-primary tabular-nums">{percent}%</p>
        <Meter value={percent} label="Umumiy progress" />
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-secondary">Darslar</dt>
          <dd className="font-semibold text-text-primary tabular-nums">{completed} / {total} yakunlandi</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-text-secondary">Faol kurslar</dt>
          <dd className="font-semibold text-text-primary tabular-nums">{items.length} ta</dd>
        </div>
        {profile && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-text-secondary">Tajriba</dt>
            <dd className="inline-flex items-center gap-1 font-semibold text-text-primary tabular-nums">
              <Zap className="w-3.5 h-3.5 text-progress" aria-hidden />
              {profile.xp} XP, {profile.level}-daraja
            </dd>
          </div>
        )}
      </dl>

      {items.length > 1 && (
        <ul className="space-y-3 border-t border-border-card pt-4" aria-label="Kurslar boʻyicha">
          {items.map((item) => (
            <li key={item.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="font-semibold text-text-primary na-wrap">{item.title}</span>
                <span className="text-text-secondary tabular-nums shrink-0">
                  {item.summary ? `${item.summary.percent}%` : '—'}
                </span>
              </div>
              <Meter value={item.summary?.percent ?? 0} className="h-1.5" />
            </li>
          ))}
        </ul>
      )}

      {loaded.length < items.length && (
        <p className="text-xs text-text-secondary">Ayrim kurslar progressi yuklanmadi va hisobga olinmadi.</p>
      )}
    </section>
  );
}
