import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye } from 'lucide-react';
import type { UpcomingCourse } from '../../data/upcomingCourses';
import { resolveSubject } from '../../lib/subjects';
import SubjectCover from '../subject/SubjectCover';
import { isPackageCPreviewBuild } from '../../lib/geografiyaPackageC';
import { coursePath } from '../../lib/courses';

/** Planned course: status and the description we already have. Not enrollable. */
export default function UpcomingCourseCard({ course }: { course: UpcomingCourse }) {
  const subject = resolveSubject({ slug: course.id, title: course.title });
  const titleId = `upcoming-${course.id}`;
  // LOCAL preview builds only (VITE_GEOGRAFIYA_PACKAGE_C=1): open the draft course for review.
  // The public status stays "Tayyorlanmoqda" and enrollment stays closed.
  const preview = course.id === 'geografiya' && isPackageCPreviewBuild();

  return (
    <article aria-labelledby={titleId} className="rounded-lg border border-border-card bg-surface overflow-hidden flex flex-col">
      <SubjectCover subject={subject} className="h-40">
        <span className="absolute left-0 top-4 inline-flex items-center gap-1.5 bg-baxmal px-3 py-1.5 text-sm font-semibold text-zar">
          <Clock className="w-3.5 h-3.5" aria-hidden />
          {course.badge}
        </span>
      </SubjectCover>
      <div className="p-5 flex flex-col gap-2 flex-1">
        <h3 id={titleId} className="font-display text-2xl font-bold text-text-primary leading-tight na-wrap">{course.title}</h3>
        <p className="text-sm text-text-secondary leading-relaxed na-wrap">{course.description}</p>
        <p className="mt-auto pt-3 border-t border-border-card text-sm font-semibold text-text-secondary flex items-center gap-2">
          <span className="h-2 w-2 rotate-45 bg-anor" aria-hidden />
          {course.notice}
        </p>
        {preview && (
          <Link
            to={coursePath('geografiya')}
            data-testid="preview-geografiya"
            className="inline-flex items-center gap-2 self-start rounded-md border border-accent-blue/40 px-3.5 py-2 text-sm font-bold text-accent-blue hover:bg-accent-blue/10"
          >
            <Eye className="w-4 h-4" aria-hidden /> Mahalliy ko‘rib chiqish: kursni ochish
          </Link>
        )}
      </div>
    </article>
  );
}
