import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye } from 'lucide-react';
import type { UpcomingCourse } from '../../data/upcomingCourses';
import { resolveSubject, subjectMeta } from '../../lib/subjects';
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
    <article aria-labelledby={titleId} className="rounded-2xl border border-border-card bg-surface overflow-hidden flex flex-col">
      <SubjectCover subject={subject} layout="wide" className="h-32 sm:h-36">
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#7C2D12]">
          <Clock className="w-3.5 h-3.5" aria-hidden />
          {course.badge}
        </span>
      </SubjectCover>
      <div className="p-5 flex flex-col gap-2 flex-1">
        <p className="text-sm font-semibold text-text-secondary">{subjectMeta(subject).label}</p>
        <h3 id={titleId} className="text-lg font-extrabold text-text-primary leading-snug na-wrap">{course.title}</h3>
        <p className="text-sm text-text-secondary leading-relaxed na-wrap">{course.description}</p>
        <p className="mt-auto pt-3 border-t border-border-card text-xs font-semibold text-text-secondary flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500" aria-hidden />
          {course.notice}
        </p>
        {preview && (
          <Link
            to={coursePath('geografiya')}
            data-testid="preview-geografiya"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-accent-blue/40 px-3.5 py-2 text-sm font-bold text-accent-blue hover:bg-accent-blue/10"
          >
            <Eye className="w-4 h-4" aria-hidden /> Mahalliy ko‘rib chiqish: kursni ochish
          </Link>
        )}
      </div>
    </article>
  );
}
