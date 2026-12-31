import React from 'react';

/** The error notebook: a page mended with a stitched patch. Decorative (aria-hidden). */
export default function NotebookIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden focusable="false">
      <path d="M34 20h62v88H34z" fill="var(--color-surface)" stroke="var(--baxmal)" strokeWidth="2.5" />
      <path d="M24 20h12v88H24z" fill="var(--baxmal)" stroke="var(--baxmal)" strokeWidth="2.5" />
      <path d="M30 26v76" stroke="var(--zar)" strokeWidth="2.5" strokeDasharray="5 4" />
      <path d="M48 38h36M48 50h24M48 92h20" stroke="var(--color-border-strong)" strokeWidth="2.5" />
      <path d="m82 54 24 24-24 24-24-24z" fill="var(--anor)" />
      <path d="m82 59.500 18.500 18.500L82 96.500 63.500 78z" fill="none" stroke="var(--zar)" strokeWidth="2.5" strokeDasharray="5 3.500" />
      <path d="m74 78 6 6 11-12" fill="none" stroke="#fff6e3" strokeWidth="4" />
    </svg>
  );
}
