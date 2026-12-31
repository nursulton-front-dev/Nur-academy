import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAppUser } from '../hooks/useAppUser';
import { useDismissable } from '../hooks/useDismissable';
import { authHref, returnPathFor } from '../lib/authRedirect';
import { SITE_NAME } from '../lib/seo';
import { BrandLogo } from './BrandLogo';
import HeaderUserControls from './app/HeaderUserControls';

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
  const { pathname, search } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMobileMenuOpen(false), []);
  useDismissable(mobileMenuOpen, closeMenu, menuRef, menuButtonRef);
  useEffect(() => setMobileMenuOpen(false), [pathname]);

  const next = returnPathFor(pathname, search);
  const navItems = APP_NAV.filter((n) => !n.requiresUser || appUser.status === 'user');

  const navLink = (active: boolean) =>
    `relative px-3.5 py-2 text-[15px] font-semibold transition-colors after:absolute after:inset-x-3.5 after:bottom-0.5 after:h-0.5 after:bg-zar after:transition-transform ${
      active ? 'text-zar after:scale-x-100' : 'text-text-primary after:scale-x-0 hover:text-zar'
    }`;

  return (
    <div className="na-sans flex min-h-dvh flex-col bg-primary-bg text-text-primary">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-surface focus:px-3 focus:py-2">
        Asosiy qismga oʻtish
      </a>
      <header ref={menuRef} className="baxmal sticky top-0 z-40 flex-shrink-0">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4 lg:gap-9">
            <Link to="/" className="flex shrink-0 items-center" aria-label={`${SITE_NAME} — bosh sahifa`}>
              <BrandLogo showText textClassName={appUser.status === 'user' ? 'max-sm:hidden' : 'max-[389px]:hidden'} />
            </Link>
            <nav aria-label="Asosiy menyu" className="hidden items-center md:flex">
              {navItems.map((n) => (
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
              className="p-2.5 text-text-primary hover:bg-surface-hover md:hidden"
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              aria-expanded={mobileMenuOpen}
              aria-controls="public-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="public-mobile-menu" className="space-y-3 border-t border-border-card px-4 py-4 md:hidden">
            <nav aria-label="Asosiy menyu" className="flex flex-col">
              {navItems.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  aria-current={n.match(pathname) ? 'page' : undefined}
                  className={`border-l-2 px-3 py-3 text-base font-semibold ${n.match(pathname) ? 'border-zar text-zar' : 'border-transparent text-text-primary hover:bg-surface-hover'}`}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            {appUser.status === 'guest' && (
              <div className="flex flex-col gap-2 border-t border-border-card pt-3">
                <Link to={authHref('login', next)} className="rounded-md border border-border-strong py-2.5 text-center text-[15px] font-bold text-text-primary">
                  Kirish
                </Link>
                <Link to={authHref('signup', next)} className="rounded-md bg-cta py-2.5 text-center text-[15px] font-bold text-cta-ink">
                  Roʻyxatdan oʻtish
                </Link>
              </div>
            )}
          </div>
        )}
        <div className="jiyak" aria-hidden />
      </header>

      <main id="main-content" className="naqsh flex-1">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="baxmal zardozi relative mt-auto [--zardozi-strength:0.16]">
      <div className="jiyak-thin" aria-hidden />
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-5 px-4 py-8 text-sm sm:px-6 md:flex-row lg:px-8">
        <BrandLogo size="sm" showText />
        <p className="text-center text-text-secondary">
          Asoschilar: <span className="font-semibold text-text-primary">Qudratova Adolat, Maxramov Nursulton</span>
        </p>
        <nav aria-label="Pastki menyu" className="flex items-center gap-6 font-semibold">
          <Link to="/courses" className="text-text-primary hover:text-zar">Kurslar</Link>
          <Link to="/pricing" className="text-text-primary hover:text-zar">Tariflar</Link>
          <Link to="/feedback" className="text-text-primary hover:text-zar">Fikr bildirish</Link>
        </nav>
      </div>
    </footer>
  );
}
