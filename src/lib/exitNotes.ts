/**
 * Exact texts for the "leave?" dialogs of a lesson and of a running test:
 * what is kept, what is lost, and whether a timer keeps running.
 * Pure functions, so every wording is unit-tested.
 */

export type ExitNoteTone = 'info' | 'warning' | 'saving' | 'saved' | 'error';

export interface ExitNote {
  tone: ExitNoteTone;
  text: string;
}

/**
 * What the lesson knows about the learner's latest quiz answer. "saved" is
 * reported only after the server confirmed the write.
 */
export type LessonSaveState =
  | 'idle' //    nothing entered on the current question yet
  | 'unsaved' // an answer is selected/typed, or the question is still open after a hint
  | 'saving' //  check or write in flight
  | 'saved' //   last terminal answer confirmed by the server
  | 'error' //   check or write failed
  | 'guest'; //  answer checked, but a guest has no account to save it to

export function lessonExitNotes(state: LessonSaveState): ExitNote[] {
  // Completed steps live in this browser (and progress on the server once the
  // lesson is finished), so the lesson resumes at the first unfinished step.
  const base: ExitNote = {
    tone: 'info',
    text: 'Bajarilgan qadamlar saqlanadi: qaytganingizda dars birinchi tugallanmagan qadamdan davom etadi. Darsda taymer yoʻq.',
  };
  switch (state) {
    case 'unsaved':
      return [{ tone: 'warning', text: 'Joriy javobingiz hali saqlanmagan. Chiqsangiz, u yoʻqoladi.' }, base];
    case 'saving':
      return [{ tone: 'saving', text: 'Javobingiz saqlanmoqda… Tugashini kuting yoki darsda qoling.' }, base];
    case 'saved':
      return [{ tone: 'saved', text: 'Natijangiz saqlandi.' }, base];
    case 'error':
      return [{ tone: 'error', text: 'Javobingizni saqlab boʻlmadi. Darsda qolib, qayta urinib koʻring.' }, base];
    case 'guest':
      return [{ tone: 'warning', text: 'Siz tizimga kirmagansiz: javoblaringiz hisobga saqlanmaydi.' }, base];
    default:
      return [base];
  }
}

/**
 * Leaving a running topic test / mock exam. The attempt is not graded, answers
 * are not carried into a new attempt (a re-entry draws a fresh question set),
 * and the countdown stops with the page.
 */
export function examExitNotes(answered: number, total: number): ExitNote[] {
  const answers =
    answered > 0
      ? `Belgilagan ${answered} ta javobingiz (${total} tadan) baholanmaydi va saqlanmaydi.`
      : 'Hali javob belgilamagansiz.';
  return [
    { tone: 'warning', text: `Chiqsangiz, bu urinish yakunlanmaydi. ${answers}` },
    { tone: 'info', text: 'Taymer toʻxtaydi. Qayta kirsangiz, test yangi savollar va toʻliq vaqt bilan boshidan boshlanadi.' },
    { tone: 'info', text: 'Natija kerak boʻlsa, qoling va «Yakunlash» tugmasini bosing.' },
  ];
}

/**
 * Signing out while practice answers were never sent for checking. Sign-out clears this
 * browser's personal data, drafts included; graded results stay on the server.
 */
export function signOutDraftNotes(lessonKeys: string[]): ExitNote[] {
  const where = lessonKeys.length === 1 ? `${lessonKeys[0]} darsidagi` : `${lessonKeys.join(', ')} darslaridagi`;
  return [
    { tone: 'warning', text: `${where} yuborilmagan javoblaringiz bu brauzerdan oʻchiriladi va tiklanmaydi.` },
    { tone: 'info', text: 'Tekshirilgan natijalaringiz serverda saqlangan va qayta kirganingizda koʻrinadi.' },
    { tone: 'info', text: 'Javoblarni saqlab qolish uchun «Qolish»ni bosing va mashqni tekshirishga yuboring.' },
  ];
}
