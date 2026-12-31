import React, { useCallback, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, BellOff, LogOut, Award, GraduationCap, Compass } from 'lucide-react';
import { useAppUser } from '../../hooks/useAppUser';
import { useDismissable } from '../../hooks/useDismissable';
import { authHref, returnPathFor } from '../../lib/authRedirect';
import { signOutEverywhere } from '../../lib/session';
import { listUnsentDrafts } from '../../lib/practiceDrafts';
import { signOutDraftNotes } from '../../lib/exitNotes';
import ExitConfirmDialog from './ExitConfirmDialog';
import ThemeToggle from '../ThemeToggle';
import XpIndicator from '../XpIndicator';

const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password'];

/**
 * Right side of every header (public and course shell). Session state comes
 * from useAppUser only, so the header and the page always agree:
 *  - loading → neutral placeholder (no avatar, no XP, no guest buttons)
 *  - guest   → Kirish / Roʻyxatdan oʻtish, returning to the current page
 *  - user    → XP, notifications, profile menu
 */
export default function HeaderUserControls({ compact = false }: { compact?: boolean }) {
  const appUser = useAppUser();
  const { pathname, search } = useLocation();
  const onAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));
  const next = returnPathFor(pathname, search);

  return (
    <div className="flex items-center justify-end gap-1.5 sm:gap-2.5">
      <ThemeToggle />
      {appUser.status === 'loading' && (
        <span className="flex items-center gap-2" aria-busy="true" aria-label="Hisob tekshirilmoqda">
          <span className="hidden sm:block h-8 w-24 rounded-sm bg-surface-hover" />
          <span className="h-9 w-9 rounded-sm bg-surface-hover" />
        </span>
      )}
      {appUser.status === 'guest' && !onAuthPage && (
        <>
          <Link
            to={authHref('login', next)}
            className="rounded-md px-3 py-2 text-sm font-bold text-text-primary hover:bg-surface-hover"
          >
            Kirish
          </Link>
          <Link
            to={authHref('signup', next)}
            className={`${compact ? 'hidden sm:inline-flex' : 'inline-flex'} rounded-md bg-cta px-3.5 py-2 text-sm font-bold text-cta-ink hover:bg-cta-hover`}
          >
            Roʻyxatdan oʻtish
          </Link>
        </>
      )}
      {appUser.status === 'user' && (
        <>
          <XpIndicator />
          <NotificationsButton />
          <ProfileMenu initials={appUser.initials} name={appUser.displayName} email={appUser.email} />
        </>
      )}
    </div>
  );
}

function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissable(open, close, ref, btn);
  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="rounded-md p-2 text-text-secondary hover:bg-surface-hover hover:text-text-primary"
        aria-label="Bildirishnomalar"
      >
        <Bell className="h-5 w-5" aria-hidden />
      </button>
      {open && (
        <div role="dialog" aria-label="Bildirishnomalar" className="absolute right-0 z-50 mt-2.5 w-72 paper rounded-lg border border-border-card bg-surface p-6 text-center shadow-[0_18px_40px_-12px_rgba(43,6,20,0.45)]">
          <BellOff className="mx-auto h-5 w-5 text-text-secondary" aria-hidden />
          <p className="mt-3 text-sm font-bold text-text-primary">Hozircha bildirishnomalar yoʻq</p>
          <p className="mt-1 text-sm text-text-secondary">Yangi xabarlar shu yerda koʻrinadi.</p>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ initials, name, email }: { initials: string; name: string; email: string | null }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissable(open, close, ref, btn);

  // Unsent practice answers are deleted by sign-out: ask first, "Qolish" keeps them.
  const [draftWarning, setDraftWarning] = useState<string[] | null>(null);

  const handleSignOut = async (confirmed = false) => {
    if (signingOut) return;
    const drafts = confirmed ? [] : listUnsentDrafts();
    if (drafts.length > 0) {
      setOpen(false);
      setDraftWarning(drafts);
      return;
    }
    setDraftWarning(null);
    setSigningOut(true);
    await signOutEverywhere();
    setOpen(false);
    setSigningOut(false);
    navigate('/', { replace: true });
  };

  const item = 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-primary hover:bg-surface-hover';
  return (
    <div ref={ref} className="relative">
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Profil: ${name}`}
        className="flex h-9 w-9 items-center justify-center mehrob bg-zar pt-1.5 text-xs font-bold text-baxmal-deep"
      >
        {initials}
      </button>
      <div className="paper contents">
      <ExitConfirmDialog
        open={draftWarning !== null}
        title="Tizimdan chiqasizmi?"
        notes={draftWarning ? signOutDraftNotes(draftWarning) : []}
        onStay={() => setDraftWarning(null)}
        onDismiss={() => {
          setDraftWarning(null);
          btn.current?.focus();
        }}
        onLeave={() => handleSignOut(true)}
      />
      </div>
      {open && (
        <div role="menu" aria-label="Profil" className="absolute right-0 z-50 mt-2.5 w-64 paper rounded-lg border border-border-card bg-surface p-2 shadow-[0_18px_40px_-12px_rgba(43,6,20,0.45)]">
          <div className="border-b border-border-card px-3 pb-3 pt-2">
            <p className="truncate text-sm font-bold text-text-primary">{name}</p>
            {email && <p className="mt-0.5 truncate text-sm text-text-secondary">{email}</p>}
          </div>
          <div className="py-1.5">
            <Link role="menuitem" to="/dashboard" onClick={close} className={item}>
              <GraduationCap className="h-4 w-4 text-text-secondary" aria-hidden /> Mening kurslarim
            </Link>
            <Link role="menuitem" to="/courses" onClick={close} className={item}>
              <Compass className="h-4 w-4 text-text-secondary" aria-hidden /> Kurslar katalogi
            </Link>
            <Link role="menuitem" to="/certificates" onClick={close} className={item}>
              <Award className="h-4 w-4 text-text-secondary" aria-hidden /> Sertifikatlar
            </Link>
          </div>
          <div className="border-t border-border-card pt-1.5">
            <button
              role="menuitem"
              type="button"
              onClick={() => handleSignOut()}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-error-red hover:bg-error-soft disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden /> {signingOut ? 'Chiqilmoqda…' : 'Tizimdan chiqish'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
