import React from 'react';
import SubjectCover from '../subject/SubjectCover';
import { useCourseContext } from '../../contexts/CourseContext';
import { resolveSubject } from '../../lib/subjects';

/** Opening picture of a lesson: the course's craft seen through an arch. */
export function LessonIntroIllustration() {
  const course = useCourseContext();
  return <SubjectCover subject={resolveSubject({ slug: course?.slug, title: course?.title })} layout="arch" className="aspect-[4/3] w-full rounded-lg lg:aspect-square" />;
}
