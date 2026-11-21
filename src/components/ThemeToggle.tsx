import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

/** Segmented light/dark switch, as in the auth and catalog mockups. */
export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const seg =
    'flex h-7 w-8 items-center justify-center rounded-full transition-colors duration-150';

  return (
    <div role="group" aria-label="Mavzu" className="flex shrink-0 items-center gap-0.5 rounded-full border border-border-card bg-surface p-0.5">
      <button
        type="button"
        aria-pressed={!isDark}
        aria-label="Yorugʻ rejim"
        title="Yorugʻ rejim"
        onClick={() => isDark && toggleTheme()}
        className={`${seg} ${!isDark ? 'bg-progress-soft text-accent-blue' : 'text-text-secondary hover:text-text-primary'}`}
      >
        <Sun className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        aria-pressed={isDark}
        aria-label="Qorongʻi rejim"
        title="Qorongʻi rejim"
        onClick={() => !isDark && toggleTheme()}
        className={`${seg} ${isDark ? 'bg-progress-soft text-accent-blue' : 'text-text-secondary hover:text-text-primary'}`}
      >
        <Moon className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
