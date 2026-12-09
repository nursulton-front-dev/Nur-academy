import React from 'react';
import { Users, Layers, BookOpen } from 'lucide-react';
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

  return (
    <article
      aria-labelledby={titleId}
      className="rounded-2xl border border-border-card bg-surface overflow-hidden grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] shadow-[0_1px_2px_rgba(21,40,39,0.04),0_18px_40px_-28px_rgba(21,40,39,0.35)]"
    >
      <SubjectCover subject={subject} layout="tile" className="h-40 sm:h-48 md:h-full md:min-h-[260px]" />

      <div className="p-5 sm:p-7 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          <span className="text-progress-strong">{meta.label}</span>
          <span className={`rounded-md px-2 py-0.5 ${isFree ? 'bg-progress-soft text-progress-strong' : 'bg-cta/15 text-[#B45309] dark:text-cta'}`}>
            {isFree ? 'Bepul' : `${course.price.toLocaleString('uz-UZ')} soʻm`}
          </span>
          {enrolled && <span className="rounded-md px-2 py-0.5 bg-surface-hover text-text-secondary">Yozilgansiz</span>}
        </div>

        <div className="space-y-2">
          <h3 id={titleId} className="text-xl sm:text-2xl font-extrabold text-text-primary leading-tight na-wrap">
            {course.title}
          </h3>
          {course.description && (
            <p className="text-sm text-text-secondary leading-relaxed na-wrap">{course.description}</p>
          )}
        </div>

        <dl className="grid gap-2.5 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2 sm:col-span-2">
            <Users className="w-4 h-4 mt-0.5 text-progress shrink-0" aria-hidden />
            <dt className="sr-only">Oʻqituvchilar</dt>
            <dd className="text-text-primary">
              <span className="text-text-secondary">Oʻqituvchilar: </span>
              <span className="font-semibold">{meta.teachers}</span>
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-progress shrink-0" aria-hidden />
            <dt className="sr-only">Modullar soni</dt>
            <dd className="font-semibold text-text-primary tabular-nums">
              {volume === undefined ? '…' : volume === null ? '—' : `${volume.modules} ta modul`}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-progress shrink-0" aria-hidden />
            <dt className="sr-only">Darslar soni</dt>
            <dd className="font-semibold text-text-primary tabular-nums">
              {volume === undefined ? '…' : volume === null ? '—' : `${volume.lessons} ta dars`}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-1">
          <CourseStartButton
            course={course}
            enrolled={enrolled}
            onEnrolled={onEnrolled}
            className={`${primaryAction} w-full sm:w-auto px-7`}
          />
        </div>
      </div>
    </article>
  );
}
