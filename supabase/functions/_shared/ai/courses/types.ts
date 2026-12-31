/**
 * AI profile of a course: everything the AI Mentor has to know about a subject.
 * Adding a course to the AI means adding ONE file like this and listing it in ./index.ts;
 * functions, prompts, limits and UI stay the same.
 */
export interface DomainProfile {
  /** Uzbek name shown to learners. */
  label: string;
  /** What to look at again. Must hold for ANY question of the domain, so it never states a fact as "the answer". */
  hint: string;
}

export interface CourseAiProfile {
  /** courses.id; null while the course has no row in the database yet. */
  courseId: string | null;
  slug: string;
  /** 'draft' profiles are visible to authors only: the functions refuse to serve them. */
  status: 'live' | 'draft';
  /** Whom the mentor talks to, in the genitive-free form used by the prompts. */
  audience: string;
  subject: string;
  /** Keys are question_bank.domain codes. */
  domains: Record<string, DomainProfile>;
  /** Subject-specific rules: terminology, units, known traps. Appended to every prompt. */
  rules: string[];
  /** Where the lesson text lives, so answers can be grounded in it. */
  lessonSource: 'lesson_steps' | 'course_documents';
  /** course_documents.doc_key holding { lessons: [...] } when lessonSource is 'course_documents'. */
  documentKey?: string;
  /** Pages of the course the mentor may send a learner to. */
  pages: { practice: string | null; mockExam: string | null; mistakes: string | null };
}
