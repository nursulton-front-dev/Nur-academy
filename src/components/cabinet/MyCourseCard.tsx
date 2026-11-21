import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Stethoscope, BarChart3 } from 'lucide-react';
import type { MyCourse } from '../../lib/enrollmentService';
import type { CourseSummary } from '../../lib/courseSummary';
import { coursePath } from '../../lib/courses';
import { resolveSubject, subjectMeta } from '../../lib/subjects';
import SubjectCover from '../subject/SubjectCover';
import { primaryAction, secondaryAction } from '../app/actionStyles';

interface MyCourseCardProps {
  my: MyCourse;
  /** null when this course's progress could not be loaded. */
  summary: CourseSummary | null;
}

function primaryTarget(my: MyCourse, summary: CourseSummary | null): { href: string; label: string } {
  const slug = my.course.slug;
  if (!slug) return { href: `/courses/${my.course.id}`, label: 'Kursni ochish' };
  if (!summary) return { href: coursePath(slug), label: 'Kursni ochish' };
  if (summary.nextLesson) {
    return {
      href: coursePath(slug, `dars/${summary.nextLesson.lesson.id}`),
      label: summary.completedLessons === 0 ? 'Oʻqishni boshlash' : 'Davom ettirish',
    };
  }
  return { href: coursePath(slug), label: 'Kursga oʻtish' };
}

/** Active course in "Mening kurslarim": start/continue, diagnostics and results. */
export default function MyCourseCard({ my, summary }: MyCourseCardProps) {
  const subject = resolveSubject(my.course);
  const meta = subjectMeta(subject);
  const slug = my.course.slug;
  const courseHref = slug ? coursePath(slug) : `/courses/${my.course.id}`;
  const primary = primaryTarget(my, summary);
  const titleId = `my-course-${my.course.id}`;

  return (
    <article
      aria-labelledby={titleId}
      className="group rounded-2xl border border-border-card bg-surface overflow-hidden flex flex-col sm:flex-row transition-shadow hover:shadow-[0_14px_34px_-20px_rgba(21,40,39,0.35)]"
    >
      <SubjectCover subject={subject} layout="tile" className="h-28 sm:h-auto sm:w-48 lg:w-56 shrink-0" />

      <div className="flex-1 min-w-0 p-5 sm:p-6 flex flex-col gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="text-progress-strong">{meta.label}</span>
            <span
              className={`rounded-md px-2 py-0.5 ${
                my.tier === 'pro' ? 'bg-cta/15 text-[#B45309] dark:text-cta' : 'bg-surface-hover text-text-secondary'
              }`}
            >
              {my.tier === 'pro' ? 'Pro' : 'Bepul'}
            </span>
          </div>
          <h3 id={titleId} className="text-lg sm:text-xl font-extrabold text-text-primary leading-snug na-wrap">
            <Link to={courseHref} className="hover:text-progress-strong transition-colors">
              {my.course.title}
            </Link>
          </h3>
          <p className="text-sm text-text-secondary">
            Oʻqituvchilar: <span className="font-semibold text-text-primary">{meta.teachers}</span>
          </p>
        </div>

        {summary ? (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-xs font-semibold">
              <span className="text-text-secondary tabular-nums">
                {summary.completedLessons} / {summary.totalLessons} dars yakunlandi
              </span>
              <span className="text-progress tabular-nums">{summary.percent}%</span>
            </div>
            <div
              className="h-2 rounded-full bg-progress-track overflow-hidden"
              role="progressbar"
              aria-label={`${my.course.title}: kurs progressi`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={summary.percent}
            >
              <div className="h-full rounded-full bg-progress transition-[width] duration-700" style={{ width: `${summary.percent}%` }} />
            </div>
          </div>
        ) : (
          <p className="text-xs text-text-secondary">Progressni yuklab boʻlmadi — kursni ochib koʻring.</p>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Link to={primary.href} className={`${primaryAction} w-full sm:w-auto`}>
            {primary.label}
            <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
          {slug && (
            <>
              <Link to={coursePath(slug, 'diagnostika')} className={`${secondaryAction} flex-1 sm:flex-none`}>
                <Stethoscope className="w-4 h-4 text-progress" aria-hidden />
                Diagnostika
              </Link>
              <Link to={coursePath(slug, 'natija')} className={`${secondaryAction} flex-1 sm:flex-none`}>
                <BarChart3 className="w-4 h-4 text-progress" aria-hidden />
                Natijalar
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
