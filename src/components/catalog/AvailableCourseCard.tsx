import React from 'react';
import type { CourseMeta } from '../../lib/courses';
import { resolveSubject, subjectMeta } from '../../lib/subjects';
import SubjectCover from '../subject/SubjectCover';
import CourseStartButton from '../CourseStartButton';
import { primaryAction } from '../app/actionStyles';

import type { CourseVolume } from '../../hooks/useCourseVolume';

interface AvailableCourseCardProps {
  course: CourseMeta;
  enrolled: boolean;
  /** undefined = loading, null = failed to load. */
  volume: CourseVolume | null | undefined;
  onEnrolled: (courseId: string) => void;
}

/** Horizontal catalog card for an open course. */
export default function AvailableCourseCard({ course, enrolled, volume, onEnrolled }: AvailableCourseCardProps) {
  const subject = resolveSubject(course);
  const meta = subjectMeta(subject);
  const titleId = `course-${course.id}`;
  const isFree = course.price <= 0;

  const count = (n: number | undefined, unit: string) =>
    volume === undefined ? '…' : volume === null ? '—' : `${n} ta ${unit}`;

  return (
    <article aria-labelledby={titleId} className="grid overflow-hidden rounded-lg border border-border-card bg-surface md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <SubjectCover subject={subject} layout="arch" className="h-56 md:h-full md:min-h-[320px]" />

      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="space-y-2.5">
          <h3 id={titleId} className="na-wrap font-display text-[28px] font-bold leading-[1.12] text-text-primary sm:text-[34px]">
            {course.title}
          </h3>
          {course.description && (
            <p className="na-wrap max-w-[60ch] text-[15px] leading-relaxed text-text-secondary">{course.description}</p>
          )}
        </div>

        <dl className="divide-y divide-border-card border-y border-border-card text-[15px]">
          {[
            ['Oʻqituvchilar', meta.teachers],
            ['Hajmi', `${count(volume?.modules, 'modul')}, ${count(volume?.lessons, 'dars')}`],
            ['Narxi', isFree ? 'Bepul' : `${course.price.toLocaleString('uz-UZ')} soʻm`],
          ].map(([term, value]) => (
            <div key={term} className="flex items-baseline gap-4 py-2.5">
              <dt className="w-28 shrink-0 text-text-secondary">{term}</dt>
              <dd className="font-semibold text-text-primary tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center gap-4">
          <CourseStartButton course={course} enrolled={enrolled} onEnrolled={onEnrolled} className={`${primaryAction} w-full sm:w-auto`} />
          {enrolled && <span className="text-sm font-semibold text-success-green">Siz bu kursga yozilgansiz</span>}
        </div>
      </div>
    </article>
  );
}
