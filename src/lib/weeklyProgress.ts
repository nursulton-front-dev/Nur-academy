import { supabase } from './supabase';

/**
 * Number of distinct lessons the user completed since `since` (inclusive),
 * read from the `progress` table — the same rows syncUserProgress uses to
 * mark lessons completed. Throws on a query error so the UI can say so
 * instead of showing a fake zero.
 */
export async function fetchLessonsCompletedSince(userId: string, since: Date): Promise<number> {
  const { data, error } = await supabase
    .from('progress')
    .select('lesson_id')
    .eq('user_id', userId)
    .eq('completed', true)
    .gte('completed_at', since.toISOString());

  if (error) throw new Error(error.message);

  const lessonIds = (data ?? [])
    .map((row: { lesson_id: string | null }) => row.lesson_id)
    .filter((id): id is string => Boolean(id));
  return new Set(lessonIds).size;
}
