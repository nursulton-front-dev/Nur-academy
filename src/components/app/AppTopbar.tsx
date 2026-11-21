import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import HeaderUserControls from './HeaderUserControls';

interface AppTopbarProps {
  onMenuClick?: () => void;
  /** Drawer state, for aria-expanded on the menu button. */
  menuOpen?: boolean;
  /** id of the drawer the menu button controls. */
  menuControls?: string;
  menuButtonRef?: React.Ref<HTMLButtonElement>;
  /** Where the logo links to (the course home inside a course). */
  homeHref?: string;
}

/**
 * Header of the course shell: logo, catalog search, and the same session
 * controls as the public header (HeaderUserControls), so a guest is shown as a
 * guest here too — never a demo avatar.
 */
export default function AppTopbar({
  onMenuClick,
  menuOpen = false,
  menuControls,
  menuButtonRef,
  homeHref = '/',
}: AppTopbarProps) {
  const navigate = useNavigate();
  const [searchVal, setSearchVal] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchVal.trim();
    navigate(query ? `/courses?q=${encodeURIComponent(query)}` : '/courses');
  };

  return (
    <header className="na-sans sticky top-0 z-40 flex-shrink-0 border-b border-border-card bg-surface">
      <div className="flex min-h-16 w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 sm:gap-x-4 sm:px-6 md:flex-nowrap">
        <div className="flex min-w-0 shrink-0 items-center gap-1.5">
          {onMenuClick && (
            <button
              ref={menuButtonRef}
              type="button"
              onClick={onMenuClick}
              aria-expanded={menuOpen}
              aria-controls={menuControls}
              className="rounded-xl p-2.5 text-text-primary hover:bg-surface-hover md:hidden"
              aria-label={menuOpen ? 'Kurs menyusini yopish' : 'Kurs menyusini ochish'}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
          )}
          <Link to={homeHref} className="flex items-center gap-2.5" aria-label="Nur Academy — kurs bosh sahifasi">
            <BrandLogo size="md" showText={false} />
            <span className="brand-wordmark hidden text-xl font-extrabold tracking-tight text-text-primary lg:inline">Nur Academy</span>
          </Link>
        </div>

        <div className="hidden flex-1 justify-center md:flex">
          <form onSubmit={handleSearch} role="search" className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" aria-hidden />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Kurslarni qidirish…"
              aria-label="Kurslar katalogidan qidirish"
              className="w-full rounded-full border border-border-card bg-surface-hover py-2 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-secondary outline-none focus:border-accent-blue focus:bg-surface focus:ring-3 focus:ring-accent-blue/20"
            />
          </form>
        </div>

        <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1 md:ml-0">
          <Link
            to="/courses"
            className="rounded-xl p-2.5 text-text-secondary hover:bg-surface-hover hover:text-text-primary md:hidden"
            aria-label="Kurslarni qidirish"
          >
            <Search className="h-5 w-5" aria-hidden />
          </Link>
          <HeaderUserControls compact />
        </div>
      </div>
    </header>
  );
}
