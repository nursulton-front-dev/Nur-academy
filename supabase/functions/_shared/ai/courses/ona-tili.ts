import type { CourseAiProfile } from './types.ts';

/**
 * DRAFT for the announced course (src/data/upcomingCourses.ts, id 'ona-tili').
 * The sections below are a working list, NOT the official attestation specification:
 * replace them with the specification's sections, set courseId and switch status to 'live'.
 */
export const onaTili: CourseAiProfile = {
  courseId: null,
  slug: 'ona-tili',
  status: 'draft',
  audience: 'ona tili va adabiyot oʻqituvchisi',
  subject: 'Ona tili',
  domains: {
    fonetika_imlo: {
      label: 'Fonetika va imlo',
      hint: 'Soʻzni boʻgʻinlarga ajratib, aytilishi bilan yozilishini solishtiring. Qaysi imlo qoidasi ishlashini nomlab koʻring.',
    },
    leksika: {
      label: 'Leksikologiya',
      hint: 'Soʻzning gapdagi maʼnosini oʻz soʻzingiz bilan ayting, keyin variantlarni shu maʼnoga solishtiring.',
    },
    morfologiya: {
      label: 'Morfologiya',
      hint: 'Soʻzga soʻroq bering va qoʻshimchalarni birma-bir ajrating: turkum va shakl shundan bilinadi.',
    },
    sintaksis: {
      label: 'Sintaksis va punktuatsiya',
      hint: 'Avval ega va kesimni toping, keyin qolgan boʻlaklarga kesimdan soʻroq bering.',
    },
    metodika: {
      label: 'Oʻqitish metodikasi',
      hint: 'Dars maqsadi va oʻquvchi faoliyatiga qarang: qaysi usul aynan shu koʻnikmani mashq qildiradi?',
    },
  },
  rules: [
    'Qoidani ayt, soʻng bitta qisqa misolda koʻrsat.',
    'Misol gaplarni oʻzing tuz; badiiy asardan iqtibosni faqat berilgan matnda boʻlsa keltir.',
    'Imloda amaldagi lotin yozuvi qoidalariga amal qil.',
  ],
  lessonSource: 'lesson_steps',
  pages: { practice: 'testlar', mockExam: 'imtihon', mistakes: 'xatolar' },
};
