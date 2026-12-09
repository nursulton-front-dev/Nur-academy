import { supabase } from './supabase';

// Fixed identifiers for the platform's first-class courses.
// The Attestatsiya course is seeded in Supabase with this exact UUID
// (see the migration SQL in PROJECT_STATUS / the onboarding task), so the
// client can enroll a user against it without a slug lookup.
export const ATTESTATSIYA_COURSE_ID = '0a7e57a7-0000-4000-8000-000000000001';

// Canonical slug for the attestatsiya course (used by legacy → /kurs redirects).
export const ATTESTATSIYA_SLUG = 'attestatsiya';

// Fixed identifiers for Geografiya 2026 course
export const GEOGRAFIYA_COURSE_ID = '0c7e57a7-0000-4000-8000-000000000003';
export const GEOGRAFIYA_SLUG = 'geografiya';

/** Course catalog metadata, read from the `courses` table by slug. */
export interface CourseMeta {
  id: string;
  slug: string | null;
  title: string;
  description: string | null;
  cover_url: string | null;
  price: number;
  is_published: boolean;
  exam_duration_minutes?: number | null;
  /** Server flag for local/staging preview of an unpublished course (migration 20261121190000). */
  preview_open?: boolean;
}

/** May a learner open this course? Published, or opened for preview by the server. */
export function isCourseOpenable(meta: Pick<CourseMeta, 'is_published' | 'preview_open'>): boolean {
  return meta.is_published || meta.preview_open === true;
}

const BASE_COLUMNS = 'id, slug, title, description, cover_url, price, is_published';
const COURSE_COLUMNS = 'id, slug, title, description, cover_url, price, is_published, exam_duration_minutes';
const SLUG_COLUMNS = `${COURSE_COLUMNS}, preview_open`;

/**
 * Lists every published course, ordered for the catalog by order_index.
 * By default a failure returns [] (landing page); pass throwOnError where an
 * empty list would be misleading (catalog).
 */
export async function fetchPublishedCourses(options: { throwOnError?: boolean } = {}): Promise<CourseMeta[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(COURSE_COLUMNS)
    .eq('is_published', true)
    .order('order_index', { ascending: true });
  if (error) {
    if (error.message?.includes('exam_duration_minutes')) {
      const fallback = await supabase
        .from('courses')
        .select(BASE_COLUMNS)
        .eq('is_published', true)
        .order('order_index', { ascending: true });
      if (!fallback.error) return (fallback.data as CourseMeta[]) ?? [];
    }
    console.error('fetchPublishedCourses failed:', error.message);
    if (options.throwOnError) throw new Error(error.message);
    return [];
  }
  return (data as CourseMeta[]) ?? [];
}

/** Looks up a course by its URL slug. Returns null if not found or on error. */
export async function fetchCourseBySlug(slug: string): Promise<CourseMeta | null> {
  // Older schemas lack preview_open / exam_duration_minutes: retry with fewer columns (42703).
  for (const columns of [SLUG_COLUMNS, COURSE_COLUMNS, BASE_COLUMNS]) {
    const { data, error } = await supabase.from('courses').select(columns).eq('slug', slug).maybeSingle();
    if (!error) return (data as unknown as CourseMeta) ?? null;
    if (error.code !== '42703' && !/column .* does not exist/i.test(error.message ?? '')) {
      console.error('fetchCourseBySlug failed:', error.message);
      return null;
    }
  }
  return null;
}

/**
 * Builds an internal course URL: coursePath('attestatsiya', 'dars/123')
 * → '/kurs/attestatsiya/dars/123'. The single source of truth for course
 * links so the app is navigable for ANY course by slug.
 */
export function coursePath(slug: string, sub = ''): string {
  const clean = sub.replace(/^\/+/, '');
  return clean ? `/kurs/${slug}/${clean}` : `/kurs/${slug}`;
}

// Goal options shared by the onboarding flow. `value` maps to enrollments.goal_score.
export interface GoalOption {
  value: number;
  title: string; // short Uzbek label (toifa)
  subtitle: string; // descriptive tag
}

export const ATTESTATSIYA_GOAL_OPTIONS: GoalOption[] = [
  { value: 55, title: "55+ ball", subtitle: "Attestatsiyadan o‘tish" },
  { value: 70, title: "70+ ball", subtitle: "Birinchi toifa" },
  { value: 80, title: "80+ ball", subtitle: "Oliy toifa" },
  { value: 86, title: "86+ ball", subtitle: "Yuqori natija" }
];
