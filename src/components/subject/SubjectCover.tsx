import React, { useId } from 'react';
import type { SubjectId } from '../../lib/subjects';

/**
 * One reusable cover per discipline: an Uzbek girih ornament field plus the
 * subject's sign — informatika `</>`, geografiya relief contour lines,
 * ona tili `Aa`. The same cover is used in the catalog, the cabinet and on
 * the course home so a subject is recognisable everywhere.
 *
 * The art is fixed (it does not follow the theme) — it reads as a printed
 * cover on both light and dark surfaces.
 */
interface SubjectStyle {
  background: string;
  ornament: string;
  ornamentOpacity: number;
}

const STYLES: Record<SubjectId, SubjectStyle> = {
  informatika: {
    background: 'linear-gradient(135deg, #064947 0%, #0A5A55 100%)',
    ornament: '#2DD4BF',
    ornamentOpacity: 0.2,
  },
  geografiya: {
    background: 'linear-gradient(135deg, #10305A 0%, #1B4F7C 100%)',
    ornament: '#7DD3FC',
    ornamentOpacity: 0.18,
  },
  'ona-tili': {
    background: 'linear-gradient(135deg, #6E2810 0%, #9C3C18 100%)',
    ornament: '#FDBA74',
    ornamentOpacity: 0.24,
  },
  other: {
    background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
    ornament: '#CBD5E1',
    ornamentOpacity: 0.16,
  },
};

const CREAM = '#FFF4DE';
const ORANGE = '#FF820E';

interface SubjectCoverProps {
  subject: SubjectId;
  /** wide: sign sits on the right (banners, horizontal cards). tile: sign centred. */
  layout?: 'wide' | 'tile';
  className?: string;
  /** Accessible name; omit when the cover sits next to the course title. */
  label?: string;
  children?: React.ReactNode;
}

export default function SubjectCover({
  subject,
  layout = 'tile',
  className = '',
  label,
  children,
}: SubjectCoverProps) {
  const style = STYLES[subject];
  const patternId = `girih-${useId().replace(/:/g, '')}`;
  const signPosition =
    layout === 'wide'
      ? 'right-[5%] top-1/2 -translate-y-1/2 h-[80%] max-h-44'
      : 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[64%] max-h-40';

  return (
    <div
      className={`relative overflow-hidden isolate ${className}`}
      style={{ background: style.background }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-subject={subject}
    >
      <svg className="absolute inset-0 w-full h-full" aria-hidden focusable="false">
        <defs>
          <pattern id={patternId} width="44" height="44" patternUnits="userSpaceOnUse">
            <Girih color={style.ornament} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} opacity={style.ornamentOpacity} />
      </svg>

      <svg
        viewBox="0 0 120 120"
        className={`absolute aspect-square ${signPosition}`}
        aria-hidden
        focusable="false"
      >
        <SubjectSign subject={subject} />
      </svg>

      {children && <div className="relative z-10 h-full">{children}</div>}
    </div>
  );
}

/** Eight-point girih star with linking diamonds — one 44×44 tile. */
function Girih({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round">
      <rect x="12" y="12" width="20" height="20" />
      <rect x="12" y="12" width="20" height="20" transform="rotate(45 22 22)" />
      <circle cx="22" cy="22" r="3.2" />
      <path d="M0 -4 L4 0 L0 4 L-4 0 Z M44 -4 L48 0 L44 4 L40 0 Z M0 40 L4 44 L0 48 L-4 44 Z M44 40 L48 44 L44 48 L40 44 Z" />
      <path d="M22 0 V5 M22 39 V44 M0 22 H5 M39 22 H44" />
    </g>
  );
}

function SubjectSign({ subject }: { subject: SubjectId }) {
  switch (subject) {
    case 'informatika':
      return (
        <g fill="none" stroke={CREAM} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 34 L14 60 L40 86" />
          <path d="M68 26 L52 94" />
          <path d="M80 34 L106 60 L80 86" />
          <rect x="94" y="12" width="13" height="13" rx="3" fill={ORANGE} stroke="none" transform="rotate(12 100 18)" />
        </g>
      );
    case 'geografiya':
      return (
        // Relief contour lines: irregular, non-concentric rings rising to an
        // off-centre summit, with a smaller second hill — reads as terrain.
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 74 C10 46 30 22 58 18 C84 14 108 30 112 56 C116 82 100 104 72 108 C52 111 38 100 24 98 C12 96 7 88 8 74 Z" stroke="#7DD3C0" strokeWidth="3" opacity="0.5" />
          <path d="M22 70 C24 50 40 32 62 30 C82 28 98 42 98 60 C98 80 84 94 66 94 C52 94 44 86 34 84 C24 82 21 78 22 70 Z" stroke="#7DD3C0" strokeWidth="3.2" opacity="0.7" />
          <path d="M40 64 C42 50 54 42 68 42 C80 42 88 52 86 63 C84 76 74 82 64 80 C56 78 52 74 46 73 C40 72 39 69 40 64 Z" stroke={CREAM} strokeWidth="3.6" />
          <path d="M58 60 C60 54 66 51 72 53 C77 55 78 61 75 65 C72 69 66 69 62 67 C59 65 57 63 58 60 Z" stroke={CREAM} strokeWidth="3.8" />
          <path d="M16 40 C20 30 30 26 36 30 C42 34 40 44 32 48 C24 51 13 48 16 40 Z" stroke="#7DD3C0" strokeWidth="2.8" opacity="0.65" />
          <path d="M63 58 L68 50 L73 58 Z" fill={ORANGE} stroke="none" />
        </g>
      );
    case 'ona-tili':
      return (
        <g>
          <text
            x="60"
            y="80"
            textAnchor="middle"
            fill={CREAM}
            fontFamily="Inter, system-ui, sans-serif"
            fontWeight="800"
            fontSize="64"
            letterSpacing="-2"
          >
            Aa
          </text>
          <path d="M22 96 H98" stroke={ORANGE} strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g fill="none" stroke={CREAM} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
          <path d="M18 34 C34 28 48 28 60 38 C72 28 86 28 102 34 V90 C86 84 72 84 60 94 C48 84 34 84 18 90 Z" />
          <path d="M60 38 V94" />
        </g>
      );
  }
}
