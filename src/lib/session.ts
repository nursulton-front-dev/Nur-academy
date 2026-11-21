import { supabase } from './supabase';

/**
 * Per-user app data lives in localStorage under these prefixes. It is cleared
 * on sign-out so nothing leaks to the next person on a shared device. The
 * theme preference ('theme') is intentionally kept.
 */
const USER_DATA_PREFIXES = ['nur_', 'answers_', 'result_'];

export function clearLocalUserData(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (USER_DATA_PREFIXES.some((p) => key.startsWith(p))) localStorage.removeItem(key);
    }
  } catch (err) {
    console.error('[session] could not clear local user data:', err);
  }
}

/** Signs out and clears local learner data. Callers navigate afterwards. */
export async function signOutEverywhere(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) console.error('[session] sign-out failed:', error.message);
  clearLocalUserData();
}
