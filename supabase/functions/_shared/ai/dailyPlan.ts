/**
 * Decides what a learner should do today. Plain rules, no model: the model only words the result,
 * so the plan is the same with or without it and can be tested.
 */
import { domainLabel, type CourseAiProfile } from './courses/index.ts';

export interface PlanInput {
  goal: number;
  /** Latest finished diagnostic or mock exam, whichever is newer; null when there is none. */
  score: number | null;
  /** Share of correct answers per question_bank.domain, 0–100. */
  domainPercent: Record<string, number>;
  currentLesson: string | null;
  mockExamCount: number;
  daysSinceMockExam: number | null;
}

export interface PlanStep {
  kind: 'diagnostic' | 'lesson' | 'practice' | 'mistakes' | 'mock_exam';
  label: string;
  /** Page inside the app. */
  href: string;
}

export interface DailyPlan {
  steps: PlanStep[];
  facts: string[];
}

const WEAK_BELOW = 70;
const MOCK_EVERY_DAYS = 7;

export function buildDailyPlan(profile: CourseAiProfile, input: PlanInput): DailyPlan {
  const path = (sub: string) => `/kurs/${profile.slug}/${sub}`;
  const facts: string[] = [];
  const steps: PlanStep[] = [];

  if (input.score === null) {
    facts.push('Hali diagnostika yoki sinov imtihoni topshirilmagan, shuning uchun kuchli va zaif boʻlimlar nomaʼlum');
    steps.push({ kind: 'diagnostic', label: 'Diagnostika testi', href: path('diagnostika') });
  } else {
    facts.push(`Oxirgi natija: ${input.score} ball, maqsad: ${input.goal} ball`);
  }

  const ranked = Object.entries(input.domainPercent).sort((a, b) => a[1] - b[1]);
  const weakest = ranked[0];
  const strongest = ranked[ranked.length - 1];
  if (weakest && weakest[1] < WEAK_BELOW) {
    const label = domainLabel(profile, weakest[0]);
    facts.push(`Eng past boʻlim: ${label}, ${Math.round(weakest[1])}% toʻgʻri`);
    if (profile.pages.practice) steps.push({ kind: 'practice', label: `${label}: mavzu testi`, href: path(profile.pages.practice) });
    if (profile.pages.mistakes) steps.push({ kind: 'mistakes', label: 'Xatolar daftari', href: path(profile.pages.mistakes) });
  }
  if (strongest && strongest !== weakest && strongest[1] >= WEAK_BELOW) {
    facts.push(`Eng kuchli boʻlim: ${domainLabel(profile, strongest[0])}, ${Math.round(strongest[1])}% toʻgʻri`);
  }

  if (input.currentLesson) {
    steps.push({ kind: 'lesson', label: 'Darsni davom ettirish', href: path(`dars/${encodeURIComponent(input.currentLesson)}`) });
  }

  const mockDue = input.daysSinceMockExam === null || input.daysSinceMockExam >= MOCK_EVERY_DAYS;
  if (input.score !== null && mockDue && profile.pages.mockExam) {
    facts.push(
      input.daysSinceMockExam === null
        ? 'Sinov imtihoni hali topshirilmagan'
        : `Oxirgi sinov imtihonidan ${input.daysSinceMockExam} kun oʻtgan`,
    );
    steps.push({ kind: 'mock_exam', label: 'Sinov imtihoni', href: path(profile.pages.mockExam) });
  }

  return { steps: steps.slice(0, 3), facts };
}

/** The recommendation when no model is available. */
export function planText(plan: DailyPlan): string {
  const first = plan.steps[0];
  const why = plan.facts.length ? `${plan.facts.slice(0, 2).join('. ')}.` : '';
  if (!first) return `${why} Bugun oʻtilgan darslardan birini takrorlang.`.trim();
  return `${why} Bugun shundan boshlang: ${first.label}.`.trim();
}

/** Percent per domain from either result shape: { percentage } or { correct, total }. */
export function toPercents(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [code, value] of Object.entries(raw as Record<string, { percentage?: number; correct?: number; total?: number }>)) {
    if (typeof value?.percentage === 'number') out[code] = value.percentage;
    else if (value?.total) out[code] = ((value.correct ?? 0) / value.total) * 100;
  }
  return out;
}
