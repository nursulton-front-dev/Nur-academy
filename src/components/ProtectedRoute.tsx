import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authHref, DEFAULT_AFTER_AUTH } from '../lib/authRedirect';
import SessionPending from './SessionPending';

/** Signed-in only. A guest goes to sign-in and comes back to this exact page. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();

  if (loading) return <SessionPending />;
  if (!user) return <Navigate to={authHref('login', `${pathname}${search}`)} replace />;
  return <Outlet />;
}

/** "/" in strict sign-in mode: guests go to sign-in, learners to their cabinet. */
export function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <SessionPending />;
  return <Navigate to={user ? DEFAULT_AFTER_AUTH : '/login'} replace />;
}
