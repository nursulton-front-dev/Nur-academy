import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import type { Module } from '../../data/attestatsiyaMocks';
import { mockTopicTests } from '../../data/attestatsiyaMocks';
import { coursePath } from '../../lib/courses';
import Meter from '../app/Meter';
import { textAction } from '../app/actionStyles';
import { moduleDisplayTitle } from '../../lib/courseSummary';

interface ModulesSectionProps {
  slug: string;
  modules: Module[];
}

/** Course modules with their real access state (completed / current / locked). */
export default function ModulesSection({ slug, modules }: ModulesSectionProps) {
  return (
    <section aria-labelledby="modules-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="modules-heading" className="font-display text-2xl font-bold text-text-primary">
          Oʻquv modullari
        </h2>
        <Link to={coursePath(slug, 'testlar')} className={textAction}>
          Mavzu testlari
        </Link>
      </div>

      <ol className="divide-y divide-border-card overflow-hidden rounded-lg border border-border-card bg-surface">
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
    <li className={`flex items-center gap-4 p-4 sm:gap-5 sm:px-5 ${isCurrent ? 'bg-progress-soft' : ''}`}>
      <span
        className={`mehrob flex h-12 w-10 shrink-0 items-center justify-center pt-1.5 font-display text-lg font-bold ${
          isCurrent
            ? 'bg-baxmal text-zar'
            : isCompleted
              ? 'bg-zar text-baxmal-deep'
              : 'bg-surface-muted text-text-secondary'
        }`}
        aria-hidden
      >
        {isCompleted ? <Check className="h-5 w-5" strokeWidth={3} /> : number}
      </span>

      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className={`na-wrap text-base font-bold leading-snug ${isLocked ? 'text-text-secondary' : 'text-text-primary'}`}>
          <span className="sr-only">{number}-modul: </span>
          {moduleDisplayTitle(module.title)}
        </h3>
        <p className="text-sm text-text-secondary">
          {isLocked
            ? 'Oldingi modul darslari yakunlangach ochiladi'
            : `${done}/${total} dars yakunlandi${test ? `, mavzu testi: ${test.questionsCount} savol` : ''}`}
        </p>
        {isCurrent && <Meter value={pct} className="h-2" />}
      </div>

      {isLocked ? (
        <Lock className="h-4 w-4 shrink-0 text-text-muted" aria-hidden />
      ) : (
        <Link to={href} className={textAction} aria-label={`${moduleDisplayTitle(module.title)}: ${isCompleted ? 'takrorlash' : 'ochish'}`}>
          {isCompleted ? 'Takrorlash' : 'Ochish'}
        </Link>
      )}
    </li>
  );
}
