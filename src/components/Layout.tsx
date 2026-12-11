import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import RouteFallback from './RouteFallback';
import { Menu, X } from 'lucide-react';
import { useAppUser } from '../hooks/useAppUser';
import { useDismissable } from '../hooks/useDismissable';
import { authHref, returnPathFor } from '../lib/authRedirect';
import { BrandLogo } from './BrandLogo';
import HeaderUserControls from './app/HeaderUserControls';

const LANDING_SECTIONS = [
  { id: 'kurslar', label: 'Kurslar' },
  { id: 'afzalliklar', label: 'Afzalliklar' },
  { id: 'bosqichlar', label: 'Qanday ishlaydi' },
  { id: 'tariflar', label: 'Tariflar' },
  { id: 'savollar', label: 'Savol-javoblar' },
];

interface NavEntry {
  to: string;
  label: string;
  match: (pathname: string) => boolean;
  requiresUser?: boolean;
}

const APP_NAV: NavEntry[] = [
  { to: '/courses', label: 'Kurslar', match: (p) => p.startsWith('/courses') },
  { to: '/pricing', label: 'Tariflar', match: (p) => p.startsWith('/pricing') },
  { to: '/dashboard', label: 'Mening kurslarim', match: (p) => p.startsWith('/dashboard'), requiresUser: true },
];

/** Public chrome: one header and one footer for every non-course page, including auth. */
export function Layout() {
  const appUser = useAppUser();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isLanding = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMobileMenuOpen(false), []);
  useDismissable(mobileMenuOpen, closeMenu, menuRef, menuButtonRef);
  useEffect(() => setMobileMenuOpen(false), [pathname]);

  const next = returnPathFor(pathname, search);
  const navItems = APP_NAV.filter((n) => !n.requiresUser || appUser.status === 'user');

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (!isLanding) {
      navigate(`/#${id}`);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navLink = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      active ? 'bg-accent-blue text-white' : 'text-text-primary hover:bg-surface-hover'
    }`;

  return (
    <div className="na-sans flex min-h-dvh flex-col bg-primary-bg text-text-primary">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
        Asosiy qismga oʻtish
      </a>
      <header ref={menuRef} className="sticky top-0 z-40 flex-shrink-0 border-b border-border-card bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4 lg:gap-8">
            <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Nur Academy — bosh sahifa">
              <BrandLogo size="md" showText={false} />
              <span className="brand-wordmark text-lg font-extrabold tracking-tight text-text-primary max-[359px]:hidden sm:text-xl">Nur Academy</span>
            </Link>
            <nav aria-label="Asosiy menyu" className="hidden items-center gap-1 md:flex">
              {isLanding
                ? LANDING_SECTIONS.map((s) => (
                    <a key={s.id} href={`#${s.id}`} onClick={(e) => scrollToSection(e, s.id)} className={navLink(false)}>
                      {s.label}
                    </a>
                  ))
                : navItems.map((n) => (
                    <Link key={n.to} to={n.to} aria-current={n.match(pathname) ? 'page' : undefined} className={navLink(n.match(pathname))}>
                      {n.label}
                    </Link>
                  ))}
            </nav>
          </div>

          <div className="flex items-center gap-1">
            <HeaderUserControls compact />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl p-2.5 text-text-primary hover:bg-surface-hover md:hidden"
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              aria-expanded={mobileMenuOpen}
              aria-controls="public-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="public-mobile-menu" className="space-y-3 border-t border-border-card bg-surface px-4 py-4 md:hidden">
            <nav aria-label="Asosiy menyu" className="flex flex-col gap-1">
              {isLanding
                ? LANDING_SECTIONS.map((s) => (
                    <a key={s.id} href={`#${s.id}`} onClick={(e) => scrollToSection(e, s.id)} className="rounded-xl px-3 py-2.5 text-[15px] font-semibold text-text-primary hover:bg-surface-hover">
                      {s.label}
                    </a>
                  ))
                : navItems.map((n) => (
                    <Link
                      key={n.to}
                      to={n.to}
                      aria-current={n.match(pathname) ? 'page' : undefined}
                      className={`rounded-xl px-3 py-2.5 text-[15px] font-semibold ${n.match(pathname) ? 'bg-progress-soft text-accent-blue' : 'text-text-primary hover:bg-surface-hover'}`}
                    >
                      {n.label}
                    </Link>
                  ))}
            </nav>
            {appUser.status === 'guest' && (
              <div className="flex flex-col gap-2 border-t border-border-card pt-3">
                <Link to={authHref('login', next)} className="rounded-xl border border-border-strong py-2.5 text-center text-[15px] font-bold text-text-primary">
                  Kirish
                </Link>
                <Link to={authHref('signup', next)} className="rounded-xl bg-cta py-2.5 text-center text-[15px] font-bold text-cta-ink">
                  Roʻyxatdan oʻtish
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>

      {!isLanding && <SiteFooter />}
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border-card bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-6 text-sm sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <span className="flex items-center gap-2">
            <BrandLogo size="sm" showText={false} />
            <span className="brand-wordmark font-extrabold text-text-primary">Nur Academy</span>
          </span>
          <span className="hidden h-5 w-px bg-border-card sm:block" aria-hidden />
          <p className="text-center text-text-secondary">
            Asoschilar: <span className="font-semibold text-text-primary">Qudratova Adolat, Maxramov Nursulton</span>
          </p>
        </div>
        <nav aria-label="Pastki menyu" className="flex items-center gap-5">
          <Link to="/courses" className="text-text-secondary hover:text-text-primary">Kurslar</Link>
          <Link to="/pricing" className="text-text-secondary hover:text-text-primary">Tariflar</Link>
          <Link to="/feedback" className="text-text-secondary hover:text-text-primary">Fikr bildirish</Link>
        </nav>
      </div>
    </footer>
  );
}
