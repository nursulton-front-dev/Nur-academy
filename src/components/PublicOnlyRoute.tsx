import React from 'react';
import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { safeNext } from '../lib/authRedirect';
import SessionPending from './SessionPending';

/**
 * Guard for /login and /signup. A signed-in visitor goes where the auth flow
 * was heading (?next=…, validated) — the same target the form itself uses
 * after a successful sign-in, so the two can never race to different pages.
 */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  const [params] = useSearchParams();

  if (loading) return <SessionPending />;
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;
  return <Outlet />;
}
