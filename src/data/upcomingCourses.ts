export interface UpcomingCourse {
  id: string;
  title: string;
  description: string;
  badge: string;
  notice: string;
}

/** Announcements only: these courses are not open for enrollment. */
export const upcomingCourses: UpcomingCourse[] = [
  {
    id: 'ona-tili',
    title: 'Ona tili attestatsiyasi',
    description: 'Ona tili o‘qituvchilari uchun attestatsiyaga tayyorgarlik kursini rejalashtiryapmiz. Kurs ochilganda, dastur bilan shu yerda tanishishingiz mumkin.',
    badge: 'Tayyorlanmoqda',
    notice: 'Kursga yozilish hali ochilmagan',
  },
];
