import { DEFAULT_AFTER_AUTH, safeNext } from './authRedirect';

/**
 * Where to continue after a password reset. Kept in localStorage (the email
 * link usually opens a new tab) instead of in the link itself, so the Supabase
 * redirect URL stays exactly /reset-password as configured.
 */
const KEY = 'na_reset_next';

export function rememberResetReturn(next: string): void {
  try {
    localStorage.setItem(KEY, safeNext(next));
  } catch {
    /* storage unavailable (private mode) — fall back to the default */
  }
}

/** Reads the stored target without consuming it (safe in a state initializer). */
export function peekResetReturn(): string {
  try {
    return safeNext(localStorage.getItem(KEY));
  } catch {
    return DEFAULT_AFTER_AUTH;
  }
}

export function clearResetReturn(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
