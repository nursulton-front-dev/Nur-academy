import React from 'react';

/**
 * Note card with three key points and a pencil — for "Mening konspektlarim".
 * Theme-token colours; decorative (aria-hidden).
 */
export default function NotesIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden focusable="false">
      <rect x="8" y="8" width="112" height="112" rx="28" fill="var(--color-progress-soft)" />
      <rect x="28" y="22" width="64" height="84" rx="10" fill="var(--color-surface)" stroke="var(--color-progress-strong)" strokeWidth="2.5" />
      {[44, 64, 84].map((y, i) => (
        <g key={y}>
          <circle cx="42" cy={y} r="7" fill={i === 0 ? 'var(--color-cta)' : 'var(--color-progress)'} />
          <text x="42" y={y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill={i === 0 ? 'var(--color-cta-ink)' : 'var(--color-surface)'}>
            {i + 1}
          </text>
          <path d={`M54 ${y - 2}h26M54 ${y + 4}h18`} stroke="var(--color-border-strong)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
      {/* pencil */}
      <g transform="rotate(40 96 86)">
        <rect x="90" y="56" width="12" height="44" rx="3" fill="var(--color-cta)" />
        <path d="M90 100l6 12 6-12z" fill="var(--color-surface)" stroke="var(--color-progress-strong)" strokeWidth="2" strokeLinejoin="round" />
        <rect x="90" y="56" width="12" height="7" rx="2" fill="var(--color-progress-strong)" />
      </g>
    </svg>
  );
}
