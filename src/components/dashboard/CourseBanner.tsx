import React from 'react';
import SubjectCover from '../subject/SubjectCover';
import type { SubjectId } from '../../lib/subjects';

interface CourseBannerProps {
  subject: SubjectId;
  title: string;
  moduleCount: number;
  lessonCount: number;
  /** What to do next (NextLessonCard). */
  children?: React.ReactNode;
}

/** Velvet head of the course home: course title, the next lesson, and the subject's craft in an arch. */
export default function CourseBanner({ subject, title, moduleCount, lessonCount, children }: CourseBannerProps) {
  return (
    <div className="baxmal zardozi relative [--zardozi-strength:0.24]">
      <div className="mx-auto flex max-w-[1280px] items-stretch gap-8 px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="min-w-0 flex-1 pb-14">
          <h1 className="na-wrap font-sans text-lg font-bold leading-snug text-zar sm:text-xl">{title}</h1>
          <p className="mt-1 text-sm text-text-secondary tabular-nums">
            {moduleCount} ta modul, {lessonCount} ta dars
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>
        <SubjectCover subject={subject} layout="arch" className="hidden w-64 shrink-0 !bg-transparent [&>span:first-child]:hidden lg:block" />
      </div>
      <div className="sharafa" aria-hidden />
    </div>
  );
}
