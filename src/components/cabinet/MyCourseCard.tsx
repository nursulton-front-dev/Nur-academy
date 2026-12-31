import React from 'react';
import { Link } from 'react-router-dom';
import type { MyCourse } from '../../lib/enrollmentService';
import type { CourseSummary } from '../../lib/courseSummary';
import { coursePath } from '../../lib/courses';
import { resolveSubject, subjectMeta } from '../../lib/subjects';
import Meter from '../app/Meter';
import SubjectCover from '../subject/SubjectCover';
import { primaryAction, textAction } from '../app/actionStyles';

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
    <article aria-labelledby={titleId} className="flex flex-col overflow-hidden rounded-lg border border-border-card bg-surface sm:flex-row">
      <SubjectCover subject={subject} layout="arch" className="h-44 shrink-0 sm:h-auto sm:w-52 lg:w-60" />

      <div className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-7">
        <div className="space-y-2">
          <h3 id={titleId} className="na-wrap font-display text-2xl font-bold leading-tight text-text-primary sm:text-[28px]">
            <Link to={courseHref} className="hover:text-accent-blue">
              {my.course.title}
            </Link>
          </h3>
          <p className="text-sm leading-relaxed text-text-secondary">
            {my.tier === 'pro' ? 'Pro tarif' : 'Bepul tarif'}. Oʻqituvchilar: {meta.teachers}
          </p>
        </div>

        {summary ? (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 text-sm font-semibold tabular-nums">
              <span className="text-text-secondary">
                {summary.completedLessons} / {summary.totalLessons} dars yakunlandi
              </span>
              <span className="text-text-primary">{summary.percent}%</span>
            </div>
            <Meter value={summary.percent} label={`${my.course.title}: kurs progressi`} />
          </div>
        ) : (
          <p className="text-sm text-text-secondary">Progressni yuklab boʻlmadi — kursni ochib koʻring.</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to={primary.href} className={`${primaryAction} w-full sm:w-auto`}>
            {primary.label}
          </Link>
          {slug && (
            <>
              <Link to={coursePath(slug, 'diagnostika')} className={textAction}>Diagnostika</Link>
              <Link to={coursePath(slug, 'natija')} className={textAction}>Natijalar</Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
