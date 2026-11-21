import React from 'react';

/**
 * Notebook with a corrected mark — for "Xatolar daftari". Colours come from the
 * theme tokens, so it works in light and dark mode. Decorative (aria-hidden).
 */
export default function NotebookIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden focusable="false">
      <rect x="8" y="8" width="112" height="112" rx="28" fill="var(--color-progress-soft)" />
      {/* back page */}
      <rect x="36" y="26" width="58" height="76" rx="8" fill="var(--color-surface)" stroke="var(--color-border-strong)" strokeWidth="2" transform="rotate(6 65 64)" />
      {/* cover */}
      <rect x="30" y="24" width="60" height="80" rx="8" fill="var(--color-surface)" stroke="var(--color-progress-strong)" strokeWidth="2.5" />
      <rect x="30" y="24" width="12" height="80" rx="6" fill="var(--color-progress)" />
      {[38, 52, 66, 80].map((y) => (
        <circle key={y} cx="36" cy={y} r="2.2" fill="var(--color-surface)" />
      ))}
      {/* lines */}
      <path d="M50 42h30M50 54h24M50 66h30M50 78h18" stroke="var(--color-border-strong)" strokeWidth="2.5" strokeLinecap="round" />
      {/* wrong → right */}
      <path d="M72 72l8 8m0-8l-8 8" stroke="var(--color-error-red)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="92" cy="92" r="15" fill="var(--color-cta)" />
      <path d="M85 92l5 5 9-10" fill="none" stroke="var(--color-cta-ink)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
