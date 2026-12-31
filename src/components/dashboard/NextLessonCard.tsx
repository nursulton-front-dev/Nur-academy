import React from 'react';
import { Link } from 'react-router-dom';
import type { NextLesson } from '../../lib/courseSummary';
import { moduleDisplayTitle } from '../../lib/courseSummary';
import { coursePath } from '../../lib/courses';
import { primaryAction, secondaryAction } from '../app/actionStyles';

interface NextLessonCardProps {
  slug: string;
  nextLesson: NextLesson | null;
  completedLessons: number;
  isFinished: boolean;
}

/** Which lesson is next, and a button into it. Sits on the velvet course banner. */
export default function NextLessonCard({ slug, nextLesson, completedLessons, isFinished }: NextLessonCardProps) {
  if (!nextLesson) {
    return (
      <section aria-labelledby="next-lesson-heading" className="space-y-4">
        <h2 id="next-lesson-heading" className="font-display text-3xl font-bold leading-tight sm:text-[42px]">
          {isFinished ? 'Barcha darslar yakunlandi' : 'Bu kursda hali darslar yoʻq'}
        </h2>
        <p className="max-w-prose text-base leading-relaxed text-text-secondary">
          {isFinished
            ? 'Bilimingizni mock imtihon bilan tekshiring va natijalaringizni tahlil qiling.'
            : 'Darslar qoʻshilganda shu yerda keyingi dars koʻrinadi.'}
        </p>
        {isFinished && (
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={coursePath(slug, 'imtihon')} className={primaryAction}>
              Mock imtihonga oʻtish
            </Link>
            <Link to={coursePath(slug, 'natija')} className={secondaryAction}>
              Natija va tahlil
            </Link>
          </div>
        )}
      </section>
    );
  }

  const { lesson, module, moduleNumber } = nextLesson;
  const isStart = completedLessons === 0;
  const lessonPosition = module.lessons.findIndex((l) => l.id === lesson.id) + 1;

  return (
    <section aria-labelledby="next-lesson-heading">
      <p className="text-[15px] font-semibold text-text-secondary">{isStart ? 'Birinchi dars' : 'Keyingi dars'}</p>
      <h2 id="next-lesson-heading" className="na-wrap mt-1 font-display text-3xl font-bold leading-[1.1] sm:text-[42px]">
        {lesson.title}
      </h2>
      <p className="na-wrap mt-2.5 text-[15px] text-text-secondary">
        {moduleNumber}-modul, {moduleDisplayTitle(module.title)}: {lessonPosition}-dars, jami {module.lessons.length} ta
      </p>
      <Link to={coursePath(slug, `dars/${lesson.id}`)} className={`${primaryAction} mt-6 w-full px-8 text-base sm:w-fit`}>
        {isStart ? 'Darsni boshlash' : 'Darsni davom ettirish'}
      </Link>
    </section>
  );
}
