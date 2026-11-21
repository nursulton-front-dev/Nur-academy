/**
 * What the lesson knows about the learner's latest answer, as shown in the
 * "Darsdan chiqasizmi?" dialog. "saved" is reported only after the server
 * confirmed the write (lessonQuizService.recordAnswer resolved true).
 */
export type LessonSaveState =
  | 'idle' //    nothing entered on the current question yet
  | 'unsaved' // an answer is selected/typed, or the question is still open after a hint
  | 'saving' //  check or write in flight
  | 'saved' //   last terminal answer confirmed by the server
  | 'error' //   check or write failed
  | 'guest'; //  answer checked, but a guest has no account to save it to

/** Body text for the exit dialog; null when the question alone is enough. */
export function exitDialogMessage(state: LessonSaveState): string | null {
  switch (state) {
    case 'unsaved':
      return 'Joriy javobingiz hali saqlanmagan.';
    case 'saving':
      return 'Javobingiz saqlanmoqda…';
    case 'saved':
      return 'Natijangiz saqlandi.';
    case 'error':
      return 'Javobingizni saqlab boʻlmadi. Darsda qolib, qayta urinib koʻring.';
    case 'guest':
      return 'Siz tizimga kirmagansiz: javoblaringiz hisobga saqlanmaydi.';
    default:
      return null;
  }
}
