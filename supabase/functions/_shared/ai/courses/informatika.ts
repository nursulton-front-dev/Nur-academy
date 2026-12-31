import type { CourseAiProfile } from './types.ts';

export const informatika: CourseAiProfile = {
  courseId: '0a7e57a7-0000-4000-8000-000000000001',
  slug: 'attestatsiya',
  status: 'live',
  audience: 'informatika oʻqituvchisi',
  subject: 'Informatika va axborot texnologiyalari',
  domains: {
    axborot_savodxonlik: {
      label: 'Axborot va raqamli savodxonlik',
      hint: 'Savoldagi asosiy atamaning taʼrifini eslang va har bir variantni shu taʼrifga solishtiring. Oʻlchov birliklari boʻlsa, avval ularni bir xil birlikka keltiring.',
    },
    kompyuter_office: {
      label: 'Kompyuter tizimlari va Office',
      hint: 'Savol qurilma, operatsion tizim yoki dastur haqida ekanini aniqlang. Soʻng oʻsha vositaning aynan shu vazifani qanday bajarishini amalda koʻz oldingizga keltiring.',
    },
    mantiq_sanoq: {
      label: 'Mantiq va sanoq sistemalari',
      hint: 'Shartni qogʻozga yozib, amallarni birma-bir bajaring. Sanoq sistemalarida razryad qiymatlarini, mantiqda amallar tartibini alohida tekshiring.',
    },
    dasturlash_mb: {
      label: "Dasturlash va ma'lumotlar bazasi",
      hint: 'Kod yoki soʻrovni satrma-satr bajarib, oʻzgaruvchilar qiymatini yozib boring. Sikl necha marta ishlashiga va chegaraviy qiymatlarga eʼtibor bering.',
    },
    grafika_veb: {
      label: 'Grafika va veb-texnologiyalar',
      hint: 'Savol tasvir turi, fayl formati yoki veb-sahifa elementi haqida ekanini ajrating va variantlarni oʻsha belgisi boʻyicha solishtiring.',
    },
    tarmoqlar: {
      label: 'Tarmoqlar',
      hint: 'Savoldagi vosita yoki protokol tarmoqning qaysi bosqichida va nima uchun ishlashini eslang, soʻng mos kelmaydigan variantlarni chiqarib tashlang.',
    },
    xavfsizlik: {
      label: 'Xavfsizlik va raqamli xizmatlar',
      hint: 'Avval qanday xavf yoki xizmat haqida soʻralayotganini aniqlang, keyin qaysi chora aynan shu holatga taalluqli ekanini oʻylang.',
    },
    pedagogika: {
      label: 'Pedagogika va metodika',
      hint: 'Vaziyatda oʻquvchi faoliyati va dars maqsadi qanday koʻrsatilganiga qarang. Metodning nomiga emas, uning asosiy belgisiga tayaning.',
    },
  },
  rules: [
    'Hisoblash savollarida amallarni qadam bilan koʻrsat va natijani tekshir.',
    'Atamalarni oʻzbek darsliklaridagi shaklda yoz; zarur boʻlsa inglizchasini qavsda ber.',
  ],
  lessonSource: 'lesson_steps',
  pages: { practice: 'testlar', mockExam: 'imtihon', mistakes: 'xatolar' },
};
