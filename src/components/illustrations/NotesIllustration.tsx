import React from 'react';

/** Own notes: a bound notebook with an embroidered cover. Decorative (aria-hidden). */
export default function NotesIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden focusable="false">
      <path d="M36 20h64v88H36z" fill="var(--baxmal)" />
      <path d="M24 20h12v88H24z" fill="var(--anor)" />
      <path d="M30 26v76" stroke="var(--zar)" strokeWidth="2.5" strokeDasharray="5 4" />
      <path d="M42 26h52v76H42z" fill="none" stroke="var(--zar)" strokeWidth="1.500" />
      <path d="M52 92V62c0-9 9-12 16-20 7 8 16 11 16 20v30z" fill="var(--color-surface)" stroke="var(--zar)" strokeWidth="2.5" />
      <path d="M60 68h16M60 76h16M60 84h10" stroke="var(--color-border-strong)" strokeWidth="2.5" />
      <path d="M84 20h8v34l-4-4-4 4z" fill="var(--zar)" />
    </svg>
  );
}
