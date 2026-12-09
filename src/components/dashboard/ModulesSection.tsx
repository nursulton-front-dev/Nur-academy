import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ArrowRight, Layers } from 'lucide-react';
import type { Module } from '../../data/attestatsiyaMocks';
import { mockTopicTests } from '../../data/attestatsiyaMocks';
import { coursePath } from '../../lib/courses';
import { moduleDisplayTitle } from '../../lib/courseSummary';

interface ModulesSectionProps {
  slug: string;
  modules: Module[];
}

/** Course modules with their real access state (completed / current / locked). */
export default function ModulesSection({ slug, modules }: ModulesSectionProps) {
  return (
    <section aria-labelledby="modules-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="modules-heading" className="flex items-center gap-2 text-base font-extrabold text-text-primary">
          <Layers className="w-4 h-4 text-progress" aria-hidden />
          Oʻquv modullari
          <span className="text-sm font-semibold text-text-secondary tabular-nums">({modules.length})</span>
        </h2>
        <Link to={coursePath(slug, 'testlar')} className="text-sm font-bold text-progress hover:text-progress-strong hover:underline underline-offset-4">
          Mavzu testlari
        </Link>
      </div>

      <ol className="space-y-2">
        {modules.map((mod, index) => (
          <React.Fragment key={mod.id}>
            <ModuleRow slug={slug} module={mod} number={index + 1} />
          </React.Fragment>
        ))}
      </ol>
    </section>
  );
}

function ModuleRow({ slug, module, number }: { slug: string; module: Module; number: number }) {
  const isCompleted = module.status === 'completed';
  const isCurrent = module.status === 'current';
  const isLocked = module.status === 'locked';
  const done = module.lessons.filter((l) => l.status === 'completed').length;
  const total = module.lessons.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const test = mockTopicTests.find((t) => t.moduleId === module.id);
  const target =
    module.lessons.find((l) => l.status === 'current') ?? module.lessons.find((l) => l.status !== 'locked');
  const href = target ? coursePath(slug, `dars/${target.id}`) : coursePath(slug);

  return (
    <li
      className={`flex items-center gap-3 sm:gap-4 rounded-xl border p-3.5 sm:p-4 ${
        isCurrent ? 'border-progress/50 bg-progress-soft/60' : 'border-border-card bg-surface'
      }`}
    >
      <span
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
          isCurrent
            ? 'bg-progress text-white dark:text-slate-950'
            : isCompleted
              ? 'bg-progress-soft text-progress-strong'
              : 'bg-primary-bg text-text-secondary border border-border-card'
        }`}
        aria-hidden
      >
        {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : isLocked ? <Lock className="w-4 h-4" /> : number}
      </span>

      <div className="flex-1 min-w-0 space-y-1.5">
        <h3 className={`text-sm font-bold leading-snug na-wrap ${isLocked ? 'text-text-secondary' : 'text-text-primary'}`}>
          <span className="sr-only">{number}-modul: </span>
          {moduleDisplayTitle(module.title)}
        </h3>
        <p className="text-xs text-text-secondary">
          {isLocked
            ? 'Yopiq — oldingi modul darslari yakunlangach ochiladi'
            : `${done}/${total} dars yakunlandi${test ? ` · mavzu testi: ${test.questionsCount} savol` : ''}`}
        </p>
        {!isLocked && (
          <div className="h-1.5 w-full rounded-full bg-progress-track overflow-hidden" aria-hidden>
            <div className="h-full rounded-full bg-progress" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>

      {!isLocked && (
        <Link
          to={href}
          className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
            isCurrent
              ? 'bg-surface text-progress-strong border border-progress/40 hover:bg-progress-soft'
              : 'text-progress hover:bg-progress-soft'
          }`}
          aria-label={`${moduleDisplayTitle(module.title)}: ${isCompleted ? 'takrorlash' : 'ochish'}`}
        >
          {isCompleted ? 'Takrorlash' : 'Ochish'}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden />
        </Link>
      )}
    </li>
  );
}
