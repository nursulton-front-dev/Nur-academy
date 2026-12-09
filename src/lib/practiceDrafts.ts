import { DRAFT_PREFIX } from './geografiyaPractice';

/**
 * Lessons whose practice answers exist only in this browser (never graded on the server).
 * Sign-out wipes them, so the header asks before signing out. Key format:
 * `nur_geo_practice_<userId>_<lessonKey>`; a draft without any answer is not worth a warning.
 */
export function listUnsentDrafts(storage: Pick<Storage, 'length' | 'key' | 'getItem'> | null = safeStorage()): string[] {
  if (!storage) return [];
  const lessons: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(DRAFT_PREFIX)) continue;
    const rest = key.slice(DRAFT_PREFIX.length);
    const sep = rest.indexOf('_');
    if (sep < 0) continue;
    try {
      const draft = JSON.parse(storage.getItem(key) ?? 'null') as { answers?: Record<string, string> } | null;
      if (draft?.answers && Object.keys(draft.answers).length > 0) lessons.push(rest.slice(sep + 1));
    } catch {
      // Unreadable draft: nothing the learner could lose.
    }
  }
  return lessons.sort();
}

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
