import React, { useId } from 'react';

const TEAL = '#064947';
const TEAL_MID = '#0A5A55';
const TEAL_SOFT = '#0F6A64';
const ORANGE = '#FF820E';
const CREAM = '#F7ECD9';
const CREAM_SHADE = '#E9D9BE';
const MINT = '#BFE3DC';

/**
 * Book-and-sun illustration for the auth screens: an open book under a rising
 * sun on deep teal, with a girih ornament breaking in from the lower corner.
 * Decorative only — the form carries all the meaning.
 */
export function AuthIllustration({ className = '' }: { className?: string }) {
  const clipId = `auth-corner-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox="0 0 640 760"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      <rect width="640" height="760" fill={TEAL} />
      {/* Soft hills behind the book */}
      <path d="M-40 400 C 80 340, 220 340, 380 410 L 380 760 L -40 760 Z" fill={TEAL_MID} />
      <path d="M260 410 C 420 340, 560 340, 690 390 L 690 760 L 260 760 Z" fill={TEAL_MID} />
      <path d="M-40 470 C 160 430, 480 430, 690 470 L 690 760 L -40 760 Z" fill={TEAL_SOFT} opacity="0.55" />

      {/* Rising sun */}
      <circle cx="320" cy="318" r="112" fill={ORANGE} />

      {/* Open book */}
      <g transform="translate(320 520) scale(1.18) translate(-320 -520)">
        {/* page stacks, back to front */}
        <path d="M318 476 C 262 434, 190 420, 104 446 L 70 556 C 160 532, 250 540, 318 586 Z" fill={CREAM_SHADE} />
        <path d="M322 476 C 378 434, 450 420, 536 446 L 570 556 C 480 532, 390 540, 322 586 Z" fill={CREAM_SHADE} />
        <path d="M318 462 C 256 414, 176 402, 116 424 L 84 542 C 168 518, 252 528, 318 574 Z" fill={CREAM} />
        <path d="M322 462 C 384 414, 464 402, 524 424 L 556 542 C 472 518, 388 528, 322 574 Z" fill={CREAM} />
        {/* page edges */}
        <g fill="none" stroke={CREAM_SHADE} strokeWidth="2" strokeLinecap="round">
          <path d="M300 470 C 250 436, 190 428, 130 444" />
          <path d="M290 486 C 240 456, 182 450, 122 466" />
          <path d="M340 470 C 390 436, 450 428, 510 444" />
          <path d="M350 486 C 400 456, 458 450, 518 466" />
        </g>
        {/* spine shadow */}
        <path d="M320 462 L 320 586" stroke={CREAM_SHADE} strokeWidth="3" />
        {/* orange cover edge */}
        <path d="M60 560 C 160 540, 252 548, 320 596 C 388 548, 480 540, 580 560" fill="none" stroke={ORANGE} strokeWidth="9" strokeLinecap="round" />
      </g>

      {/* Girih ornament breaking in from the lower-right corner */}
      <defs>
        <clipPath id={clipId}>
          <path d="M640 470 C 520 520, 430 620, 400 760 L 640 760 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="380" y="460" width="260" height="300" fill={TEAL_MID} />
        {GIRIH_GRID.map(([x, y], i) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <Star8 r={30} fill={i % 3 === 0 ? ORANGE : 'none'} stroke={CREAM} />
            <circle r="7" fill={i % 3 === 0 ? CREAM : MINT} opacity={i % 3 === 0 ? 1 : 0.85} />
          </g>
        ))}
      </g>
      <path d="M640 470 C 520 520, 430 620, 400 760" fill="none" stroke={CREAM} strokeWidth="6" />
    </svg>
  );
}

const GIRIH_GRID: Array<[number, number]> = [
  [470, 700], [540, 700], [610, 700],
  [505, 640], [575, 640], [645, 640],
  [540, 580], [610, 580],
  [575, 520], [645, 520],
];

/** Eight-point girih star centred on 0,0. */
function Star8({ r, fill, stroke }: { r: number; fill: string; stroke: string }) {
  const s = r * 0.72;
  return (
    <g fill={fill} stroke={stroke} strokeWidth={Math.max(1.5, r / 7.5)} strokeLinejoin="round">
      <rect x={-s} y={-s} width={s * 2} height={s * 2} />
      <rect x={-s} y={-s} width={s * 2} height={s * 2} transform="rotate(45)" />
    </g>
  );
}

/** Compact ornament band shown under the header on phones and tablets. */
export function OrnamentStrip({ className = '' }: { className?: string }) {
  const patternId = `strip-${useId().replace(/:/g, '')}`;
  return (
    <svg className={className} height="40" width="100%" aria-hidden focusable="false">
      <defs>
        <pattern id={patternId} width="56" height="40" patternUnits="userSpaceOnUse">
          <rect width="56" height="40" fill={MINT} />
          <g transform="translate(14 20)">
            <Star8 r={11} fill={ORANGE} stroke={CREAM} />
          </g>
          <g transform="translate(42 20)">
            <Star8 r={11} fill={TEAL} stroke={CREAM} />
            <circle r="3" fill={MINT} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="40" fill={`url(#${patternId})`} />
    </svg>
  );
}
