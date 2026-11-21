/**
 * Where to send a learner after signing in / up. Only internal paths are
 * accepted (no open redirects), and auth screens themselves are never a target
 * so login ↔ signup ↔ recovery hops cannot loop.
 */
export const DEFAULT_AFTER_AUTH = '/dashboard';

const AUTH_PATHS = ['/login', '/signup', '/register', '/forgot-password', '/reset-password'];

export function safeNext(raw: string | null | undefined, fallback: string = DEFAULT_AFTER_AUTH): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  const path = raw.split(/[?#]/)[0];
  if (AUTH_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) return fallback;
  return raw;
}

/** Builds /login or /signup with the return address preserved (omitted when it is the default). */
export function authHref(page: 'login' | 'signup' | 'forgot-password', next: string | null | undefined): string {
  const target = safeNext(next);
  return target === DEFAULT_AFTER_AUTH ? `/${page}` : `/${page}?next=${encodeURIComponent(target)}`;
}

/** The return address for a guest standing on `pathname + search`. Landing → default. */
export function returnPathFor(pathname: string, search = ''): string {
  if (pathname === '/') return DEFAULT_AFTER_AUTH;
  return safeNext(`${pathname}${search}`);
}
