import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Flame, BookOpen, Award, Lock } from 'lucide-react';

export function ScoreRing({ score, size = 132, stroke = 10 }: { score: number; size?: number; stroke?: number }) {
  const radius = (size - stroke * 2) / 2;
  const circ = radius * 2 * Math.PI;
  const offset = circ - (Math.min(100, Math.max(0, score)) / 100) * circ;
  const color =
    score >= 70 ? 'var(--theme-progress)' : score >= 50 ? 'var(--theme-warning-amber)' : 'var(--theme-error-red)';
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg height={size} width={size} className="-rotate-90" aria-hidden>
        <circle stroke="var(--theme-progress-track)" fill="transparent" strokeWidth={stroke} r={radius} cx={size / 2} cy={size / 2} />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circ} ${circ}`}
          style={{ strokeDashoffset: offset }}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-extrabold text-text-primary tabular-nums">{score}</p>
        <p className="text-[10px] font-bold text-text-secondary">/ 100 ball</p>
      </div>
    </div>
  );
}

export function Panel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-border-card bg-surface p-5 sm:p-6 space-y-4 ${className}`}>
      <h2 className="text-sm font-semibold text-text-secondary">{title}</h2>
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
      <h2 id="achievements-heading" className="text-xl font-extrabold text-text-primary">
        Yutuqlar <span className="text-base font-semibold text-text-secondary tabular-nums">{earned}/{items.length}</span>
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((a) => (
          <li
            key={a.id}
            className={`flex items-center gap-3.5 rounded-2xl border p-4 ${a.done ? 'border-progress/40 bg-progress-soft' : 'border-border-card bg-surface'}`}
          >
            <span
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                a.done ? 'bg-accent-blue text-white' : 'bg-surface-hover text-text-secondary'
              }`}
              aria-hidden
            >
              <a.icon className="h-5 w-5" />
              {!a.done && (
                <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-text-secondary text-white">
                  <Lock className="h-2.5 w-2.5" />
                </span>
              )}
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
      <div className="rounded-2xl border border-border-card bg-surface p-4 sm:col-span-2 lg:col-span-1">
        <p className="text-sm font-semibold text-text-secondary">Kurs progressi</p>
        <div className="mt-1 flex items-center gap-4">
          <p className="text-3xl font-extrabold tabular-nums text-text-primary">{percent}%</p>
          <div
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-progress-track"
            role="progressbar"
            aria-label="Kurs progressi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="h-full rounded-full bg-progress" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-border-card bg-surface p-4">
          <span className="text-accent-blue" aria-hidden>{item.icon}</span>
          <div className="min-w-0">
            <p className="text-sm text-text-secondary">{item.label}</p>
            <p className="text-xl font-extrabold tabular-nums text-text-primary">{item.value}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
