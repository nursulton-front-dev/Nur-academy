/**
 * Geografiya 2026 Course Service
 * Nur Academy - Lead Full-Stack Architect
 *
 * Implements Phase 2 & 4 specifications:
 * - Module & Lesson access with sanitized Markdown & asset linking
 * - Mashq Exercise Runner (12 questions per lesson, >=70% pass threshold)
 * - Oddiy Mock progressive unlock (M1-M2, M3-M4, M5-M6, M7)
 * - Real Mock progression (A -> B -> C, 90 mins, 50 questions, S1-S10 quotas)
 * - Server-grade determinism, zero fictitious predictions, WCAG 2.2 compliant
 */

import stagingData from '../data/geografiya/stagingCourseData.json';
import sanitizedQuestions from '../data/geografiya/sanitizedQuestions.json';
// Faqat o‘quv mashqlari (Mashq) kalitlari: mashq — mustaqil trenajyor, server attempt talab qilmaydi.
// Real va Oddiy mock kalitlari klientga yuborilmaydi — ular serverda (question_keys) tekshiriladi.
import mashqKeys from '../data/geografiya/mashqKeys.json';
import { GEOGRAFIYA_COURSE_ID, GEOGRAFIYA_SLUG } from './courses';

export interface GeografiyaLesson {
  id: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  specSection: number;
  specPoint: string;
  duration: string;
  words: string;
  orderIndex: number;
  content: string;
  assets: GeografiyaAsset[];
}

export interface GeografiyaAsset {
  assetId: string;
  title: string;
  altText: string;
  url: string;
  licenseStatus: string;
}

export interface GeografiyaQuestion {
  id: string;
  source_id: string;
  pool: string;
  variant: string;
  section: number;
  module_id: string;
  lesson_id: string;
  question_type: string;
  cognitive: string;
  topic?: string;
  stem: string;
  options: { code: string; text: string }[];
  image?: string | null;
  image_id?: string | null;
  quality_status: string;
}

export interface MashqReviewItem {
  correct: string;
  chosen?: string;
  isCorrect: boolean;
  explanation: string;
  whyWrong?: string;
}

type MashqKey = { correct: string; explanation: string; why_wrong: Record<string, string> };
const MASHQ_KEYS = mashqKeys as Record<string, MashqKey>;
export const MASHQ_PASS_PERCENT = 70;

export interface ExerciseResult {
  lessonId: string;
  correctCount: number;
  totalCount: number;
  percentage: number;
  passed: boolean;
  repeatRequired: boolean;
  feedbackText: string;
  isRepeatAttempt?: boolean;
  review?: Record<string, MashqReviewItem>;
}

export interface SectionBreakdown {
  sectionCode: string;
  sectionNumber: number;
  titleUz: string;
  correct: number;
  total: number;
  percentage: number;
  level: 'past' | 'o‘rta' | 'yuqori';
}

export const GEOGRAFIYA_SECTIONS: Record<number, string> = Object.fromEntries(
  Object.entries((stagingData as any).sections as Record<string, { title: string }>).map(([k, v]) => [Number(k), v.title])
);

const LESSON_PROGRESS_KEY = 'nur_geografiya_completed_lessons';
const EXERCISE_RESULTS_KEY = 'nur_geografiya_exercise_history';

const memStore: Record<string, string> = {};
const getStorage = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return {
    getItem: (key: string) => memStore[key] || null,
    setItem: (key: string, val: string) => {
      memStore[key] = String(val);
    },
    removeItem: (key: string) => {
      delete memStore[key];
    }
  };
};

export const geografiyaService = {
  getCourseId(): string {
    return GEOGRAFIYA_COURSE_ID;
  },

  getSlug(): string {
    return GEOGRAFIYA_SLUG;
  },

  getCourseMeta() {
    return stagingData.course;
  },

  getModules() {
    return Object.values(stagingData.modules);
  },

  getLessons(): GeografiyaLesson[] {
    const assetsList = stagingData.assets as any[];
    return (stagingData.lessons as any[]).map((l) => {
      const matchedAssets = assetsList
        .filter((a) => a.target_lessons.includes(l.id))
        .map((a) => ({
          assetId: a.asset_id,
          title: a.title,
          altText: a.alt_text,
          url: `/images/geografiya/${a.file}`,
          licenseStatus: a.license_status
        }));

      return {
        id: l.id,
        moduleId: l.module_id,
        moduleTitle: l.module_title,
        title: l.title,
        specSection: l.spec_section,
        specPoint: l.spec_point,
        duration: l.duration,
        words: l.words,
        orderIndex: l.order_index,
        content: l.content,
        assets: matchedAssets
      };
    });
  },

  getAssetById(assetId: string): GeografiyaAsset | null {
    const a = (stagingData.assets as any[]).find((x) => x.asset_id === assetId);
    if (!a) return null;
    return {
      assetId: a.asset_id,
      title: a.title,
      altText: a.alt_text,
      url: `/images/geografiya/${a.file}`,
      licenseStatus: a.license_status
    };
  },

  getLessonById(lessonId: string): GeografiyaLesson | null {
    const all = this.getLessons();
    return all.find((l) => l.id === lessonId) || null;
  },

  getLessonMashqQuestions(lessonId: string): GeografiyaQuestion[] {
    return (sanitizedQuestions as GeografiyaQuestion[])
      .filter((q) => q.pool === 'Mashq' && q.lesson_id === lessonId)
      .sort((a, b) => a.source_id.localeCompare(b.source_id));
  },

  getRealMockQuestions(variant: 'A' | 'B' | 'C'): GeografiyaQuestion[] {
    return (sanitizedQuestions as GeografiyaQuestion[]).filter(
      (q) => q.pool === 'Real mock' && q.variant === variant
    );
  },

  getOddiyMockQuestions(variant: 'O1' | 'O2' | 'O3' | 'O4'): GeografiyaQuestion[] {
    return (sanitizedQuestions as GeografiyaQuestion[]).filter(
      (q) => q.pool === 'Oddiy mock' && q.variant === variant
    );
  },

  /**
   * Evaluates lesson exercise (Mashq) answers.
   * Threshold: >= 70% of the lesson questions (12 per lesson → 9 correct).
   */
  async gradeLessonMashq(
    lessonId: string,
    answers: Record<string, string>,
    userId?: string
  ): Promise<ExerciseResult> {
    const questions = this.getLessonMashqQuestions(lessonId);
    if (questions.length === 0) {
      throw new Error(`Mashq savollari topilmadi: ${lessonId}`);
    }

    // Mashq — o‘quv trenajyori: tekshiruv lokal kalitlar bo‘yicha, har bir savolga izoh bilan.
    let correctCount = 0;
    const review: Record<string, MashqReviewItem> = {};
    for (const q of questions) {
      const key = MASHQ_KEYS[q.id];
      const chosen = answers[q.id];
      const isCorrect = Boolean(key && chosen === key.correct);
      if (isCorrect) correctCount++;
      review[q.id] = {
        correct: key?.correct ?? '',
        chosen,
        isCorrect,
        explanation: key?.explanation ?? '',
        whyWrong: chosen && !isCorrect ? key?.why_wrong?.[chosen] : undefined
      };
    }

    const totalCount = questions.length;
    const percentage = Math.round((correctCount / totalCount) * 100);
    const passed = percentage >= MASHQ_PASS_PERCENT;

    // Save progress if passed
    if (passed) {
      this.markLessonCompleted(lessonId, userId);
    }

    // Record history
    const history = this.getExerciseHistory();
    const isRepeat = history.some((h) => h.lessonId === lessonId);
    history.push({
      lessonId,
      date: new Date().toISOString(),
      score: percentage,
      passed
    });
    getStorage().setItem(EXERCISE_RESULTS_KEY, JSON.stringify(history));

    const feedbackText = passed
      ? `Ajoyib natija! ${correctCount}/${totalCount} (${percentage}%). Ushbu dars to‘liq o‘zlashtirildi.`
      : `Natija: ${correctCount}/${totalCount} (${percentage}%). Darsni o‘zlashtirish uchun kamida ${MASHQ_PASS_PERCENT}% (${Math.ceil(totalCount * MASHQ_PASS_PERCENT / 100)} ta to‘g‘ri javob) kerak. Quyidagi izohlarni ko‘rib, dars matnini qayta o‘qing.`;

    return {
      lessonId,
      correctCount,
      totalCount,
      percentage,
      passed,
      repeatRequired: !passed,
      feedbackText,
      isRepeatAttempt: isRepeat,
      review
    };
  },

  getCompletedLessons(userId?: string): string[] {
    const raw = getStorage().getItem(LESSON_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  markLessonCompleted(lessonId: string, userId?: string) {
    const completed = new Set(this.getCompletedLessons(userId));
    if (!completed.has(lessonId)) {
      completed.add(lessonId);
      getStorage().setItem(LESSON_PROGRESS_KEY, JSON.stringify(Array.from(completed)));
    }
  },

  getExerciseHistory(): any[] {
    const raw = getStorage().getItem(EXERCISE_RESULTS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  /**
   * Oddiy mock unlock rules:
   * O1 -> M1 and M2 completed
   * O2 -> M3 and M4 completed
   * O3 -> M5 and M6 completed
   * O4 -> M7 completed (M8 — yakuniy takrorlash)
   */
  getOddiyMockStatus(userId?: string) {
    const completed = new Set(this.getCompletedLessons(userId));
    const allLessons = this.getLessons();

    const isModuleDone = (modId: string) => {
      const modLessons = allLessons.filter((l) => l.moduleId === modId);
      return modLessons.length > 0 && modLessons.every((l) => completed.has(l.id));
    };

    return [
      {
        variant: 'O1',
        title: "Oddiy mock 1 (M1–M2 bo‘yicha)",
        requiredModules: ["M1", "M2"],
        unlocked: isModuleDone("M1") && isModuleDone("M2"),
        questionCount: 22,
        durationMinutes: 45
      },
      {
        variant: 'O2',
        title: "Oddiy mock 2 (M3–M4 bo‘yicha)",
        requiredModules: ["M3", "M4"],
        unlocked: isModuleDone("M3") && isModuleDone("M4"),
        questionCount: 22,
        durationMinutes: 45
      },
      {
        variant: 'O3',
        title: "Oddiy mock 3 (M5–M6: jahon geografiyasi, masalalar, grafiklar)",
        requiredModules: ["M5", "M6"],
        unlocked: isModuleDone("M5") && isModuleDone("M6"),
        questionCount: 22,
        durationMinutes: 45
      },
      {
        variant: 'O4',
        title: "Oddiy mock 4 (M7 — kasb standarti va pedagogik mahorat)",
        requiredModules: ["M7"],
        unlocked: isModuleDone("M7"),
        questionCount: 22,
        durationMinutes: 45
      }
    ];
  },

  /**
   * Classifies score unrounded:
   * past: < 50%
   * o‘rta: >= 50% and < 80%
   * yuqori: >= 80%
   */
  classifyLevel(fraction: number): 'past' | 'o‘rta' | 'yuqori' {
    if (fraction < 0.50) return 'past';
    if (fraction < 0.80) return 'o‘rta';
    return 'yuqori';
  },

  /**
   * Calculates S1-S10 breakdown from exam answers.
   */
  computeSectionBreakdown(
    questions: GeografiyaQuestion[],
    correctQuestionIds: Set<string>
  ): SectionBreakdown[] {
    const sections: Record<number, { correct: number; total: number }> = {};
    for (let s = 1; s <= 10; s++) {
      sections[s] = { correct: 0, total: 0 };
    }

    for (const q of questions) {
      if (!sections[q.section]) {
        sections[q.section] = { correct: 0, total: 0 };
      }
      sections[q.section].total += 1;
      if (correctQuestionIds.has(q.id)) {
        sections[q.section].correct += 1;
      }
    }

    return Object.entries(sections).map(([sStr, stats]) => {
      const sNum = Number(sStr);
      const fraction = stats.total > 0 ? stats.correct / stats.total : 0;
      return {
        sectionCode: `S${sNum}`,
        sectionNumber: sNum,
        titleUz: GEOGRAFIYA_SECTIONS[sNum] || `Bo‘lim ${sNum}`,
        correct: stats.correct,
        total: stats.total,
        percentage: Math.round(fraction * 100),
        level: this.classifyLevel(fraction)
      };
    });
  }
};
