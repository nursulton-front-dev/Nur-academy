import type { CourseAiProfile } from './types.ts';
import { informatika } from './informatika.ts';
import { geografiya } from './geografiya.ts';
import { onaTili } from './ona-tili.ts';

export type { CourseAiProfile, DomainProfile } from './types.ts';

/** Every course the AI knows. A new course = a new file next to these + one line here. */
export const COURSE_PROFILES: CourseAiProfile[] = [informatika, geografiya, onaTili];

/**
 * Used for a published course that has no profile yet. The mentor still works from the question
 * and the lesson text; it only lacks section names, subject rules and section hints.
 */
export function defaultProfile(courseId: string | null, slug = '', title = ''): CourseAiProfile {
  return {
    courseId,
    slug,
    status: 'live',
    audience: 'oʻqituvchi',
    subject: title || 'kurs fani',
    domains: {},
    rules: [],
    lessonSource: 'lesson_steps',
    pages: { practice: null, mockExam: null, mistakes: null },
  };
}

export function profileById(courseId: string | null | undefined): CourseAiProfile | null {
  if (!courseId) return null;
  return COURSE_PROFILES.find((p) => p.courseId === courseId) ?? null;
}

export function domainLabel(profile: CourseAiProfile, code: string): string {
  return profile.domains[code]?.label ?? code;
}

const GENERIC_HINT =
  'Savol shartini yana bir bor oʻqing va nima soʻralayotganini bir gap bilan ayting. Shundan keyin mos kelmaydigan variantlarni birma-bir chiqarib tashlang.';

/** Hint without a model. Exact domain match only: a hint from a foreign section misleads the learner. */
export function domainHint(profile: CourseAiProfile, code: string | null): string {
  return (code && profile.domains[code]?.hint) || GENERIC_HINT;
}
