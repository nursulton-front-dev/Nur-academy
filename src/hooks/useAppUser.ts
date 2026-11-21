import { useAuth } from '../contexts/AuthContext';

export type SessionStatus = 'loading' | 'guest' | 'user';

export interface AppUser {
  status: SessionStatus;
  isAuthenticated: boolean;
  displayName: string;
  email: string | null;
  initials: string;
}

/**
 * The one view of "who is here" for every header and page. There is no demo
 * identity: while Supabase restores the session the status is `loading`
 * (render a neutral placeholder), then either `guest` or `user`. Headers and
 * pages reading this hook can no longer disagree (header showing an avatar and
 * XP while the page asks the same visitor to sign in).
 */
export function useAppUser(): AppUser {
  const { user, loading } = useAuth();

  if (loading) {
    return { status: 'loading', isAuthenticated: false, displayName: '', email: null, initials: '' };
  }
  if (!user) {
    return { status: 'guest', isAuthenticated: false, displayName: '', email: null, initials: '' };
  }

  const fullName = ((user.user_metadata?.full_name as string | undefined) ?? '').trim();
  const displayName = fullName || user.email || 'Foydalanuvchi';
  return {
    status: 'user',
    isAuthenticated: true,
    displayName,
    email: user.email ?? null,
    initials: initialsFor(fullName, user.email ?? ''),
  };
}

/** "Nursulton Maxramov" → "NM"; falls back to the first two letters of the email. */
export function initialsFor(fullName: string, email: string): string {
  const words = fullName.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (email.slice(0, 2) || 'U').toUpperCase();
}
