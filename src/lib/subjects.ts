import { ATTESTATSIYA_COURSE_ID, GEOGRAFIYA_COURSE_ID } from './courses';

/**
 * A subject (discipline) is the visual identity of a course: the same subject
 * must look the same in the catalog, the cabinet and inside the course.
 */
export type SubjectId = 'informatika' | 'geografiya' | 'ona-tili' | 'other';

export interface SubjectMeta {
  id: SubjectId;
  /** Short Uzbek name of the discipline. */
  label: string;
  /** Who teaches / prepares the course. Shown on cards. */
  teachers: string;
}

const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  informatika: {
    id: 'informatika',
    label: 'Informatika',
    teachers: 'Qudratova Adolat & Maxramov Nursulton',
  },
  geografiya: {
    id: 'geografiya',
    label: 'Geografiya',
    teachers: 'Metodistlar guruhi',
  },
  'ona-tili': {
    id: 'ona-tili',
    label: 'Ona tili',
    teachers: 'Ona tili mutaxassislari',
  },
  other: {
    id: 'other',
    label: 'Kurs',
    teachers: 'Sultan’s Academy oʻqituvchilari',
  },
};

export interface SubjectSource {
  id?: string | null;
  slug?: string | null;
  title?: string | null;
}

/** Resolves a course (by id, slug or title) to its subject. */
export function resolveSubject(source: SubjectSource): SubjectId {
  if (source.id === ATTESTATSIYA_COURSE_ID) return 'informatika';
  if (source.id === GEOGRAFIYA_COURSE_ID) return 'geografiya';

  const text = `${source.slug ?? ''} ${source.title ?? ''}`.toLowerCase();
  // Named subjects first: "attestatsiya" appears in every course title, but
  // on its own (the informatika slug) it means informatika.
  if (text.includes('geografiya')) return 'geografiya';
  if (text.includes('ona tili') || text.includes('ona-tili')) return 'ona-tili';
  if (text.includes('informatika') || text.includes('attestatsiya')) return 'informatika';
  return 'other';
}

export function subjectMeta(id: SubjectId): SubjectMeta {
  return SUBJECTS[id];
}
