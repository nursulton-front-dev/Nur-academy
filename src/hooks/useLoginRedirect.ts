import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authHref } from '../lib/authRedirect';

/** Sends a guest to sign-in, returning to the current page afterwards. */
export function useLoginRedirect(): (options?: { replace?: boolean }) => void {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return useCallback(
    (options?: { replace?: boolean }) => navigate(authHref('login', `${pathname}${search}`), options),
    [navigate, pathname, search]
  );
}
