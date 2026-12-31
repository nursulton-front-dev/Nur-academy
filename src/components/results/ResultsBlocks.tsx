import React from 'react';
import { Link } from 'react-router-dom';
import Meter from '../app/Meter';
import { Star, Flame, BookOpen, Award, Lock } from 'lucide-react';

export function Panel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-border-card bg-surface p-5 sm:p-6 space-y-4 ${className}`}>
      <h2 className="font-display text-xl font-bold text-text-primary">{title}</h2>
      {children}
    </section>
  );
}

export interface MetricRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  to?: string;
}

/** One indicator row; links to the place where the learner can act on it. */
export function MetricRow({ icon, label, value, to }: MetricRowProps) {
  const content = (
    <>
      <span className="flex items-center gap-2 text-sm text-text-secondary">
        <span className="text-progress" aria-hidden>{icon}</span>
        {label}
      </span>
      <span className="text-sm font-bold text-text-primary tabular-nums">{value}</span>
    </>
  );
  return to ? (
    <Link to={to} className="flex items-center justify-between gap-3 rounded-lg -mx-2 px-2 py-1.5 hover:bg-surface-hover transition-colors">
      {content}
    </Link>
  ) : (
    <div className="flex items-center justify-between gap-3 py-1.5">{content}</div>
  );
}

interface AchievementInput {
  completedLessons: number;
  streakDays: number;
  completedTopicTests: number;
}

/** Achievement rules — unchanged from the current version of the app. */
export function buildAchievements({ completedLessons, streakDays, completedTopicTests }: AchievementInput) {
  return [
    { id: 'first-step', icon: Star, label: 'Birinchi qadam', condition: 'Birinchi darsni yakunlang', done: completedLessons >= 1 },
    { id: 'streak-3', icon: Flame, label: '3 kunlik seriya', condition: '3 kun ketma-ket oʻqing', done: streakDays >= 3 },
    { id: 'lessons-5', icon: BookOpen, label: '5 dars', condition: '5 ta darsni yakunlang', done: completedLessons >= 5 },
    { id: 'tests-3', icon: Award, label: 'Test ustasi', condition: '3 ta mavzu testini bajaring', done: completedTopicTests >= 3 },
  ];
}

export function AchievementGrid({ items }: { items: ReturnType<typeof buildAchievements> }) {
  const earned = items.filter((a) => a.done).length;
  return (
    <section aria-labelledby="achievements-heading" className="space-y-3">
      <h2 id="achievements-heading" className="font-display text-2xl font-bold text-text-primary">
        Yutuqlar <span className="text-base font-semibold text-text-secondary tabular-nums">{earned}/{items.length}</span>
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((a) => (
          <li
            key={a.id}
            className={`flex items-center gap-3.5 rounded-lg border p-4 ${a.done ? 'border-zar bg-surface' : 'border-border-card bg-surface'}`}
          >
            <span
              className={`mehrob flex h-14 w-12 shrink-0 items-center justify-center pt-2 ${
                a.done ? 'bg-baxmal text-zar' : 'bg-surface-muted text-text-secondary'
              }`}
              aria-hidden
            >
              {a.done ? <a.icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-text-primary">{a.label}</p>
              <p className="text-sm text-text-secondary">
                <span className="sr-only">{a.done ? 'Olingan. ' : 'Hali olinmagan. '}</span>
                {a.done ? 'Olingan' : a.condition}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface StatItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  value: string;
}

/** Top row of Natija va tahlil: progress bar tile + compact stats (mockup). */
export function StatStrip({ percent, items }: { percent: number; items: StatItem[] }) {
  return (
    <section aria-label="Asosiy koʻrsatkichlar" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
      <div className="rounded-lg border border-border-card bg-surface p-4 sm:col-span-2 lg:col-span-1">
        <p className="text-sm font-semibold text-text-secondary">Kurs progressi</p>
        <div className="mt-1 flex items-center gap-4">
          <p className="font-display text-4xl font-bold tabular-nums text-text-primary">{percent}%</p>
          <Meter value={percent} label="Kurs progressi" className="h-2.5 flex-1" />
        </div>
      </div>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border-card bg-surface p-4">
          <span className="text-accent-blue" aria-hidden>{item.icon}</span>
          <div className="min-w-0">
            <p className="text-sm text-text-secondary">{item.label}</p>
            <p className="font-display text-2xl font-bold tabular-nums text-text-primary">{item.value}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
