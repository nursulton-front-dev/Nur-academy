import React from 'react';
import SubjectCover from '../subject/SubjectCover';
import type { SubjectId } from '../../lib/subjects';
import { subjectMeta } from '../../lib/subjects';

interface CourseBannerProps {
  subject: SubjectId;
  title: string;
  moduleCount: number;
  lessonCount: number;
}

/** Compact subject cover heading the course home. Counts come from the DB structure. */
export default function CourseBanner({ subject, title, moduleCount, lessonCount }: CourseBannerProps) {
  return (
    <SubjectCover subject={subject} layout="wide" className="rounded-2xl min-h-[132px] sm:min-h-[148px]">
      <div className="flex h-full min-h-[132px] sm:min-h-[148px] flex-col justify-center px-5 sm:px-7 py-5 pr-[38%] sm:pr-[30%]">
        <p className="text-sm font-semibold text-[#FFE2BF]">
          {subjectMeta(subject).label}
        </p>
        <h1 className="mt-1.5 text-xl sm:text-2xl lg:text-[28px] font-extrabold leading-tight text-white na-wrap">
          {title}
        </h1>
        <p className="mt-2 text-xs sm:text-sm font-medium text-white/80 tabular-nums">
          {moduleCount} ta modul · {lessonCount} ta dars
        </p>
      </div>
    </SubjectCover>
  );
}
