import type { Module, Lesson } from '../data/attestatsiyaMocks';

/**
 * Single source of truth for "how many lessons / how far along" numbers.
 * Every surface (cabinet card, course home, sidebar, Natija va tahlil) derives
 * its lesson counts from the DB-backed Module[] through this function, so the
 * same course can never show two different lesson totals.
 */
export interface NextLesson {
  lesson: Lesson;
  module: Module;
  /** 1-based position of the module in the course. */
  moduleNumber: number;
}

export interface CourseSummary {
  moduleCount: number;
  completedModules: number;
  totalLessons: number;
  completedLessons: number;
  /** 0..100, rounded. 0 when the course has no lessons. */
  percent: number;
  /** The lesson the learner should open next; null when everything is done. */
  nextLesson: NextLesson | null;
  isFinished: boolean;
}

export function summarizeModules(modules: readonly Module[]): CourseSummary {
  let totalLessons = 0;
  let completedLessons = 0;
  let nextLesson: NextLesson | null = null;

  for (const [index, module] of modules.entries()) {
    for (const lesson of module.lessons) {
      totalLessons += 1;
      if (lesson.status === 'completed') {
        completedLessons += 1;
      } else if (nextLesson === null && lesson.status === 'current') {
        nextLesson = { lesson, module, moduleNumber: index + 1 };
      }
    }
  }

  const completedModules = modules.filter((m) => m.status === 'completed').length;
  const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    moduleCount: modules.length,
    completedModules,
    totalLessons,
    completedLessons,
    percent,
    nextLesson,
    isFinished: totalLessons > 0 && completedLessons === totalLessons,
  };
}

/** Strips the "3. " order prefix the course loader puts on module titles. */
export function moduleDisplayTitle(title: string): string {
  return title.replace(/^\d+\.\s*/, '');
}

/** Monday 00:00 (local time) of the week containing `now`. */
export function startOfWeek(now: Date = new Date()): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  return start;
}
