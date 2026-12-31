import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Lock,
  ChevronDown,
  FileText,
  PlayCircle,
  Award,
  Stethoscope,
  BookMarked,
  NotebookPen,
  CreditCard,
  BarChart3,
} from 'lucide-react';
import type { Module } from '../../data/attestatsiyaMocks';
import { coursePath } from '../../lib/courses';
import { moduleDisplayTitle } from '../../lib/courseSummary';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  badge?: number;
  onNavigate: () => void;
}

function NavItem({ to, icon, label, active, badge, onNavigate }: NavItemProps) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`relative flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? 'bg-baxmal font-semibold text-zar'
          : 'text-text-primary hover:bg-surface-hover'
      }`}
    >
      <span className="shrink-0" aria-hidden>{icon}</span>
      <span className="flex-1 na-wrap">{label}</span>
      {badge != null && badge > 0 && (
        <span className="shrink-0 rounded-sm bg-zar px-1.5 py-0.5 text-xs font-bold text-baxmal-deep">
          {badge}
        </span>
      )}
    </Link>
  );
}

function SectionLabel({ children, trailing }: { children: React.ReactNode; trailing?: React.ReactNode }) {
  return (
    <p className="mb-1.5 flex px-3 text-sm font-semibold text-text-secondary justify-between items-center">
      <span>{children}</span>
      {trailing}
    </p>
  );
}

interface CourseSidebarProps {
  slug: string;
  title: string;
  modules: Module[];
  loading: boolean;
  error: string | null;
  reviewCount: number;
  onNavigate: () => void;
}

export default function CourseSidebar({
  slug,
  title,
  modules,
  loading,
  error,
  reviewCount,
  onNavigate,
}: CourseSidebarProps) {
  const { pathname } = useLocation();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [lockedHint, setLockedHint] = useState<string | null>(null);
  const base = coursePath(slug);
  const lessonPrefix = `${base}/dars/`;
  const activeLessonId = pathname.startsWith(lessonPrefix) ? pathname.slice(lessonPrefix.length) : '';
  const activeModuleId = modules.find((m) => m.lessons.some((l) => l.id === activeLessonId))?.id ?? '';

  // Open the module that owns the open lesson, or the current module on load.
  useEffect(() => {
    const target = activeModuleId || modules.find((m) => m.status === 'current')?.id;
    if (target) setExpanded((prev) => (prev[target] ? prev : { ...prev, [target]: true }));
  }, [activeModuleId, modules]);

  const isActive = (path: string) => pathname === path;

  return (
    <nav aria-label="Kurs menyusi" className="flex flex-col gap-5 p-3">
      <div>
        <SectionLabel>Kurs</SectionLabel>
        <p className="na-wrap mb-3 px-3 font-display text-xl font-bold leading-tight text-text-primary">
          {title || (loading ? '…' : 'Kurs')}
        </p>
        <div className="space-y-0.5">
          <NavItem to={base} icon={<BookOpen className="w-4 h-4" />} label="Bosh sahifa" active={isActive(base)} onNavigate={onNavigate} />
          <NavItem
            to={coursePath(slug, 'natija')}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Natija va tahlil"
            active={isActive(coursePath(slug, 'natija'))}
            onNavigate={onNavigate}
          />
        </div>
      </div>

      <div className="border-t border-border-card" />

      <div>
        <SectionLabel
          trailing={
            <span className="text-sm tabular-nums">
              {loading ? '…' : modules.length}
            </span>
          }
        >
          Modullar
        </SectionLabel>

        {loading && (
          <div className="space-y-1.5 px-1 py-1" aria-hidden>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-9 rounded-lg bg-surface-hover animate-pulse" />
            ))}
          </div>
        )}

        {!loading && error && (
          <p role="alert" className="px-3 py-2 text-xs font-medium text-error-red leading-snug">{error}</p>
        )}

        {!loading && !error && (
          <ol className="space-y-0.5">
            {modules.map((mod, index) => (
              <React.Fragment key={mod.id}>
              <ModuleItem
                module={mod}
                number={index + 1}
                slug={slug}
                pathname={pathname}
                isOpenLessonModule={activeModuleId === mod.id}
                expanded={!!expanded[mod.id]}
                showLockedHint={lockedHint === mod.id}
                onToggle={() => setExpanded((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                onLockedPress={() => setLockedHint((cur) => (cur === mod.id ? null : mod.id))}
                onNavigate={onNavigate}
              />
              </React.Fragment>
            ))}
          </ol>
        )}
      </div>

      <div className="border-t border-border-card" />

      <div>
        <SectionLabel>Amaliyot va sinov</SectionLabel>
        <div className="space-y-0.5">
          <NavItem to={coursePath(slug, 'diagnostika')} icon={<Stethoscope className="w-4 h-4" />} label="Diagnostika" active={isActive(coursePath(slug, 'diagnostika'))} onNavigate={onNavigate} />
          <NavItem to={coursePath(slug, 'testlar')} icon={<FileText className="w-4 h-4" />} label="Mavzu testlari" active={isActive(coursePath(slug, 'testlar'))} onNavigate={onNavigate} />
          <NavItem to={coursePath(slug, 'imtihon')} icon={<Award className="w-4 h-4" />} label="Mock imtihonlar" active={pathname.startsWith(coursePath(slug, 'imtihon'))} onNavigate={onNavigate} />
          <NavItem to={coursePath(slug, 'xatolar')} icon={<BookMarked className="w-4 h-4" />} label="Xatolar daftari" active={isActive(coursePath(slug, 'xatolar'))} badge={reviewCount} onNavigate={onNavigate} />
          <NavItem to={coursePath(slug, 'konspektlar')} icon={<NotebookPen className="w-4 h-4" />} label="Mening konspektlarim" active={isActive(coursePath(slug, 'konspektlar'))} onNavigate={onNavigate} />
          <NavItem to={coursePath(slug, 'obuna')} icon={<CreditCard className="w-4 h-4" />} label="Obuna" active={isActive(coursePath(slug, 'obuna'))} onNavigate={onNavigate} />
        </div>
      </div>
    </nav>
  );
}

interface ModuleItemProps {
  module: Module;
  number: number;
  slug: string;
  pathname: string;
  isOpenLessonModule: boolean;
  expanded: boolean;
  showLockedHint: boolean;
  onToggle: () => void;
  onLockedPress: () => void;
  onNavigate: () => void;
}

function ModuleItem({
  module,
  number,
  slug,
  pathname,
  isOpenLessonModule,
  expanded,
  showLockedHint,
  onToggle,
  onLockedPress,
  onNavigate,
}: ModuleItemProps) {
  const isCompleted = module.status === 'completed';
  const isCurrent = module.status === 'current' || isOpenLessonModule;
  const isLocked = module.status === 'locked' && !isOpenLessonModule;
  const hintId = `locked-hint-${module.id}`;
  const lessonsId = `module-lessons-${module.id}`;
  const done = module.lessons.filter((l) => l.status === 'completed').length;

  const stateText = isLocked ? 'yopiq' : isCompleted ? 'yakunlangan' : isCurrent ? 'joriy modul' : '';

  return (
    <li>
      <button
        type="button"
        onClick={isLocked ? onLockedPress : onToggle}
        aria-expanded={isLocked ? undefined : expanded}
        aria-controls={isLocked ? undefined : lessonsId}
        aria-disabled={isLocked || undefined}
        aria-describedby={isLocked && showLockedHint ? hintId : undefined}
        className={`w-full flex items-start gap-2 rounded-md px-3 py-2 text-sm font-medium text-left transition-colors ${
          isCurrent
            ? 'bg-progress-soft text-progress-strong font-semibold'
            : isLocked
              ? 'text-text-secondary hover:bg-surface-hover cursor-not-allowed'
              : 'text-text-primary hover:bg-surface-hover'
        }`}
      >
        <span
          className={`mehrob -mt-0.5 flex h-7 w-6 shrink-0 items-center justify-center pt-1 text-xs font-bold ${
            isCurrent
              ? 'bg-baxmal text-zar'
              : isCompleted
                ? 'bg-zar text-baxmal-deep'
                : 'bg-surface-muted text-text-secondary'
          }`}
          aria-hidden
        >
          {isCompleted ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : number}
        </span>
        <span className="flex-1 min-w-0 na-wrap leading-snug">
          {moduleDisplayTitle(module.title)}
          <span className="sr-only">, {stateText}, {done}/{module.lessons.length} dars</span>
        </span>
        <span className="shrink-0 mt-0.5" aria-hidden>
          {isLocked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? '' : '-rotate-90'}`} />
          )}
        </span>
      </button>

      {isLocked && showLockedHint && (
        <p id={hintId} role="status" className="mx-3 mt-1 mb-1.5 rounded-md bg-surface-hover px-2.5 py-1.5 text-xs leading-snug text-text-secondary">
          Bu modul oldingi modul darslari yakunlangach ochiladi.
        </p>
      )}

      {!isLocked && expanded && (
        <ul id={lessonsId} className="ml-5 pl-3 pr-1 py-1 space-y-0.5 border-l border-border-card">
          {module.lessons.map((lesson) => {
            const href = coursePath(slug, `dars/${lesson.id}`);
            const active = pathname === href;
            const locked = lesson.status === 'locked';
            const completed = lesson.status === 'completed';
            const icon = completed ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-progress" />
            ) : locked ? (
              <Lock className="w-3 h-3 text-text-secondary" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5 text-gold-accent" />
            );

            if (locked) {
              return (
                <li key={lesson.id} className="flex items-start gap-1.5 px-2 py-1 text-[13px] text-text-secondary">
                  <span className="mt-0.5 shrink-0" aria-hidden>{icon}</span>
                  <span className="na-wrap">
                    {lesson.title}
                    <span className="sr-only"> (yopiq)</span>
                  </span>
                </li>
              );
            }
            return (
              <li key={lesson.id}>
                <Link
                  to={href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-start gap-1.5 px-2 py-1 rounded-md text-[13px] font-medium transition-colors ${
                    active ? 'bg-progress-soft text-progress-strong font-semibold' : 'text-text-primary hover:bg-surface-hover'
                  }`}
                >
                  <span className="mt-0.5 shrink-0" aria-hidden>{icon}</span>
                  <span className="na-wrap">
                    {lesson.title}
                    {completed && <span className="sr-only"> (yakunlangan)</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}
