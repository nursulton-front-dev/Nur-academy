/**
 * Geografiya course content from package C (8 modules, 32 lessons), for LOCAL preview.
 *
 * Delivery: the content is NOT in the JS bundle. After sign-in, loadPackageC() reads the course
 * documents from public.course_documents (RLS: signed-in user and a visible course); figures and
 * data tables are separate 'asset-<id>' documents fetched on demand (fetchAsset).
 *
 * - App keys are 'C-M6-D5': package A uses the same 'M6-D5'-style ids for different topics,
 *   so a bare id always means the A lesson (old links and old progress keep their meaning).
 *   The only alias is 'M6-D5' -> 'C-M6-D5' (the earlier pilot used it for this very lesson).
 * - course.json carries text, figures and materials; practice items exist only for module M6
 *   (M6.json, graded on the server by per-item keys). Other lessons show their practice as
 *   "under review" and never block reading.
 */
import { supabase } from './supabase';
import { GEOGRAFIYA_COURSE_ID } from './courses';
import { PracticeResult, ReviewRow, resultFromReview } from './geografiyaPractice';

export type CCourse = typeof import('../data/geografiya/c/course.json');
type CM6 = typeof import('../data/geografiya/c/M6.json');
export type CLessonData = CCourse['lessons'][number];
export type CBlock = CLessonData['blocks'][number];
export type CMaterial = CLessonData['materials'][number];
export type CFigureMeta = CCourse['figures'][keyof CCourse['figures']];
export type CQuestion = CM6['lessons'][number]['questions'][number] & {
  /** Figure shown with the stem (course content of the question bank); package C uses `figure` anchors instead. */
  image?: string | null;
};

/**
 * What the shared server-graded practice UI needs from any lesson: the lesson key, the exact
 * question set and the exam id its attempts are stored under (exam_attempts.exam_id_text).
 */
export interface PracticeSubject {
  lessonKey: string;
  examIdText: string;
  legacyExamIds: string[];
  questions: CQuestion[];
}

/** Normalises a package C lesson to the practice contract; null when it has no server practice. */
export function practiceSubjectOf(l: CLesson | PracticeSubject): PracticeSubject | null {
  if (!('practice' in l)) return l;
  if (l.practice.status !== 'server') return null;
  const p = l.practice as { examIdText: string; legacyExamIds: string[] };
  return { lessonKey: l.lessonKey, examIdText: p.examIdText, legacyExamIds: p.legacyExamIds, questions: l.questions };
}

export type CLesson = CLessonData & {
  /** Practice items when the lesson has server-graded practice, otherwise []. */
  questions: CQuestion[];
  specSection: number;
};

let course: CCourse | null = null;
let LESSONS: CLesson[] = [];
let loading: Promise<boolean> | null = null;

/** Build flag: this bundle may preview package C (local stand only). Content still needs loadPackageC(). */
export function isPackageCPreviewBuild(): boolean {
  return import.meta.env?.VITE_GEOGRAFIYA_PACKAGE_C === '1';
}

/** True once the course documents were delivered to this signed-in session. */
export function isPackageCEnabled(): boolean {
  return isPackageCPreviewBuild() && course !== null;
}

function install(c: CCourse, m6: CM6): void {
  const bySource = new Map(m6.lessons.map((l) => [l.sourceId, l]));
  course = c;
  LESSONS = c.lessons.map((l) => ({
    ...l,
    questions: bySource.get(l.sourceId)?.questions ?? [],
    specSection: Number(/S(\d+)/.exec(l.specPoint)?.[1] ?? 0),
  }));
}

/** Loads the learner documents once per session; false when not allowed or not a preview build. */
export function loadPackageC(): Promise<boolean> {
  if (!isPackageCPreviewBuild()) return Promise.resolve(false);
  if (course) return Promise.resolve(true);
  loading ??= (async () => {
    const { data, error } = await supabase
      .from('course_documents')
      .select('doc_key, body')
      .eq('course_id', GEOGRAFIYA_COURSE_ID)
      .in('doc_key', ['course', 'M6']);
    if (error) throw new Error(`Kurs materiallarini yuklab bo‘lmadi: ${error.message}`);
    const docs = new Map((data ?? []).map((d) => [d.doc_key as string, d.body]));
    if (!docs.has('course') || !docs.has('M6')) return false; // not visible for this account
    install(docs.get('course') as CCourse, docs.get('M6') as CM6);
    return true;
  })().catch((err) => {
    loading = null;
    throw err;
  });
  return loading;
}

/** Forget delivered content (sign-out / another learner). */
export function resetPackageC(): void {
  course = null;
  LESSONS = [];
  loading = null;
  assetUrls.forEach((u) => URL.revokeObjectURL(u));
  assetUrls.clear();
}

const assetUrls = new Map<string, string>();

/** 'asset:R-M6-01' → object URL of the figure/table delivered from course_documents. */
export async function fetchAsset(ref: string): Promise<{ url: string; filename: string }> {
  const id = ref.replace(/^asset:/, '');
  const { data, error } = await supabase
    .from('course_documents')
    .select('body')
    .eq('course_id', GEOGRAFIYA_COURSE_ID)
    .eq('doc_key', `asset-${id}`)
    .maybeSingle();
  if (error || !data) throw new Error(`Material topilmadi: ${id}`);
  const body = data.body as { mime: string; filename: string; base64: string };
  const cached = assetUrls.get(id);
  if (cached) return { url: cached, filename: body.filename };
  const bytes = Uint8Array.from(atob(body.base64), (ch) => ch.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: body.mime }));
  assetUrls.set(id, url);
  return { url, filename: body.filename };
}

function requireCourse(): CCourse {
  if (!course) throw new Error('Package C content is not loaded');
  return course;
}

export function getCModules(): CCourse['modules'] {
  return course?.modules ?? [];
}

export function getCLessons(): CLesson[] {
  return LESSONS;
}

export function packageCModuleIds(): string[] {
  return getCModules().map((m) => m.id);
}

/** Resolves 'C-M6-D5' or a registered alias ('M6-D5'); bare A ids are not C lessons. */
export function findCLesson(idOrAlias: string): CLesson | null {
  return LESSONS.find((l) => l.lessonKey === idOrAlias || l.aliases.includes(idOrAlias)) ?? null;
}

export function getFigure(id: string): CFigureMeta | null {
  return (requireCourse().figures as Record<string, CFigureMeta>)[id] ?? null;
}

export function getCourseData(): CCourse['data'] {
  return requireCourse().data;
}

export function hasServerPractice(l: CLesson): boolean {
  return l.practice.status === 'server' && l.questions.length > 0;
}

/** All exam_id_text values that belong to this lesson version (current + earlier pilot id). */
export function examIdsOf(l: CLesson | PracticeSubject): string[] {
  const s = practiceSubjectOf(l);
  return s ? [s.examIdText, ...s.legacyExamIds] : [];
}

export interface LessonResult {
  lessonKey: string;
  passed: boolean;
  result: PracticeResult;
}

/**
 * Latest graded attempt per lesson from the server. An attempt counts for a lesson only when
 * its exam_id_text is one of that lesson's ids, so A results never show up on C lessons.
 */
export async function fetchLatestResults(userId: string, lessons: Array<CLesson | PracticeSubject>): Promise<LessonResult[]> {
  const byExamId = new Map<string, CLesson | PracticeSubject>();
  lessons.forEach((l) => examIdsOf(l).forEach((id) => byExamId.set(id, l)));
  if (byExamId.size === 0) return [];
  const { data, error } = await supabase
    .from('exam_attempts')
    .select('id, exam_id_text, finished_at, total_score, answers_review')
    .eq('user_id', userId)
    .eq('course_id', GEOGRAFIYA_COURSE_ID)
    .in('exam_id_text', [...byExamId.keys()])
    .not('finished_at', 'is', null)
    .not('total_score', 'is', null)
    .order('finished_at', { ascending: false });
  if (error) throw new Error(`Natijalarni yuklab bo‘lmadi: ${error.message}`);
  const seen = new Set<string>();
  const out: LessonResult[] = [];
  for (const row of data ?? []) {
    const lesson = byExamId.get(row.exam_id_text);
    if (!lesson || seen.has(lesson.lessonKey) || !Array.isArray(row.answers_review)) continue;
    seen.add(lesson.lessonKey);
    const result = resultFromReview(row.id, row.finished_at, row.answers_review as ReviewRow[]);
    out.push({ lessonKey: lesson.lessonKey, passed: result.passed, result });
  }
  return out;
}
