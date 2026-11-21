import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Trophy } from 'lucide-react';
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

/** The first thing on the course home: which lesson is next, and a button into it. */
export default function NextLessonCard({ slug, nextLesson, completedLessons, isFinished }: NextLessonCardProps) {
  if (!nextLesson) {
    return (
      <section aria-labelledby="next-lesson-heading" className="rounded-2xl border border-border-card bg-surface p-6 sm:p-7 flex flex-col gap-4">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-progress-soft px-3 py-1 text-sm font-semibold text-progress-strong">
          <Trophy className="w-3.5 h-3.5" aria-hidden />
          {isFinished ? 'Kurs yakunlandi' : 'Darslar yoʻq'}
        </span>
        <h2 id="next-lesson-heading" className="text-xl sm:text-2xl font-extrabold text-text-primary leading-tight">
          {isFinished ? 'Barcha darslar yakunlandi' : 'Bu kursda hali darslar yoʻq'}
        </h2>
        <p className="text-sm text-text-secondary leading-relaxed max-w-prose">
          {isFinished
            ? 'Bilimingizni mock imtihon bilan tekshiring va natijalaringizni tahlil qiling.'
            : 'Darslar qoʻshilganda shu yerda keyingi dars koʻrinadi.'}
        </p>
        {isFinished && (
          <div className="flex flex-wrap gap-2.5">
            <Link to={coursePath(slug, 'imtihon')} className={primaryAction}>
              Mock imtihonga oʻtish <ArrowRight className="w-4 h-4" aria-hidden />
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
    <section
      aria-labelledby="next-lesson-heading"
      className="relative overflow-hidden rounded-2xl border border-border-card bg-surface p-6 sm:p-7 flex flex-col gap-5 shadow-[0_1px_2px_rgba(21,40,39,0.04),0_12px_32px_-18px_rgba(21,40,39,0.18)]"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-cta" />
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cta/12 px-3 py-1 text-sm font-semibold text-[#B45309] dark:text-cta">
          <Play className="w-3 h-3 fill-current" aria-hidden />
          {isStart ? 'Birinchi dars' : 'Keyingi dars'}
        </span>
        <span className="text-xs font-semibold text-text-secondary">
          {moduleNumber}-modul · {lessonPosition}-dars, modulda {module.lessons.length} ta dars
        </span>
      </div>

      <div className="space-y-1.5">
        <h2 id="next-lesson-heading" className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-text-primary leading-tight na-wrap">
          {lesson.title}
        </h2>
        <p className="text-sm text-text-secondary na-wrap">{moduleDisplayTitle(module.title)}</p>
      </div>

      <Link to={coursePath(slug, `dars/${lesson.id}`)} className={`${primaryAction} w-full sm:w-fit text-base px-6`}>
        {isStart ? 'Darsni boshlash' : 'Darsni davom ettirish'}
        <ArrowRight className="w-4 h-4" aria-hidden />
      </Link>
    </section>
  );
}
