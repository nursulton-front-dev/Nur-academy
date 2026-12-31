import type { CourseAiProfile } from './types.ts';

/** Domain codes S1–S10 are the sections of the attestation specification (stagingCourseData.sections). */
export const geografiya: CourseAiProfile = {
  courseId: '0c7e57a7-0000-4000-8000-000000000003',
  slug: 'geografiya',
  status: 'live',
  audience: 'geografiya oʻqituvchisi',
  subject: 'Geografiya',
  domains: {
    S1: {
      label: 'Geografiyaning boshlang‘ich kursi',
      hint: 'Savoldagi geografik tushunchaning taʼrifini va u Yerning qaysi qobigʻiga tegishli ekanini eslang.',
    },
    S2: {
      label: 'Materiklar va okeanlar tabiiy geografiyasi',
      hint: 'Obyektni xaritada koʻz oldingizga keltiring: qaysi materik yoki okean, qaysi kenglik va qaysi iqlim mintaqasi.',
    },
    S3: {
      label: 'O‘rta Osiyo va O‘zbekiston tabiiy geografiyasi',
      hint: 'Joyning relyefi, daryo havzasi va balandligini eslang: tabiiy sharoit koʻpincha shular orqali tushuntiriladi.',
    },
    S4: {
      label: 'O‘zbekistonning iqtisodiy va ijtimoiy geografiyasi',
      hint: 'Hududning tabiiy boyligi, aholisi va transport oʻrni qaysi tarmoq rivojiga sharoit yaratishini oʻylang.',
    },
    S5: {
      label: 'Jahon iqtisodiy va ijtimoiy geografiyasi',
      hint: 'Mamlakat yoki mintaqaning xoʻjalikdagi ixtisosini va uning sababini eslang, keyin variantlarni solishtiring.',
    },
    S6: {
      label: 'Amaliy geografiya',
      hint: 'Vaziyatda nima baholanayotganini aniqlang: tabiiy sharoit, inson taʼsiri yoki kuzatuv natijasi.',
    },
    S7: {
      label: 'Geografik masalalar',
      hint: 'Berilganlarni birliklari bilan yozib oling, birliklarni moslang va formulaga faqat shundan keyin qoʻying.',
    },
    S8: {
      label: 'Grafik materiallar',
      hint: 'Avval oʻqlar nomi, oʻlchov birligi va shartli belgilarni oʻqing, shundan soʻng qiymatlarni solishtiring.',
    },
    S9: {
      label: 'Kasb standarti',
      hint: 'Savol oʻqituvchining bilimi, koʻnikmasi yoki majburiyati haqida ekanini ajrating va eng aniq mos keladigan bandni qidiring.',
    },
    S10: {
      label: 'Pedagogik mahorat',
      hint: 'Vaziyatda oʻquvchining ehtiyoji va dars maqsadi nima ekanini toping; javob shu ikkisiga birdek xizmat qilishi kerak.',
    },
  },
  rules: [
    'Statistik raqam va reytinglarni faqat berilgan matnda boʻlsa yoz va yilini koʻrsat; boʻlmasa raqam keltirma.',
    'Chegara va hududiy bahslar haqida fikr bildirma.',
    'Masalalarda birliklarni (km, m, mm, °C) har qadamda yoz.',
  ],
  lessonSource: 'course_documents',
  documentKey: 'course',
  // /testlar lists the Informatika topic tests for every course, so the plan must not send anyone there.
  pages: { practice: null, mockExam: 'imtihon', mistakes: null },
};
