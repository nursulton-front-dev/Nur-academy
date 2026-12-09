import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { CERTIFICATES_ENABLED } from '../lib/platform';
import { primaryAction } from '../components/app/actionStyles';

/**
 * Certificates are off for the whole platform during the beta (see
 * lib/platform.ts). When CERTIFICATES_ENABLED flips, this page needs a real
 * certificate list — there is no issuing pipeline yet.
 */
export default function Certificates() {
  return (
    <div className="na-sans bg-surface min-h-[calc(100dvh-4rem)]">
      <Seo title="Sertifikatlar" description="Nur Academy sertifikatlari" canonicalPath="/certificates" />
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-8 sm:py-14 space-y-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">Sertifikatlar</h1>

        {!CERTIFICATES_ENABLED && (
          <section
            aria-labelledby="beta-heading"
            className="rounded-2xl border border-border-card p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 text-center sm:text-left"
          >
            <BetaCertificateArt />
            <div className="space-y-3">
              <p className="inline-flex items-center rounded-full bg-progress-soft px-3 py-1 text-sm font-semibold text-progress-strong">
                Beta bosqichi
              </p>
              <h2 id="beta-heading" className="text-xl sm:text-2xl font-extrabold text-text-primary leading-snug">
                Platformaning beta bosqichida sertifikat berilmaydi
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Nur Academy hozir sinov (beta) rejimida ishlamoqda. Bu butun platformaga tegishli: kursni toʻliq
                yakunlasangiz ham, hozircha sertifikat chiqarilmaydi. Sertifikat berish yoʻlga qoʻyilganda bu
                haqda shu sahifada xabar beramiz.
              </p>
              <div className="pt-2">
                <Link to="/courses" className={primaryAction}>
                  Kurslarga oʻtish
                  <ArrowRight className="w-4 h-4" aria-hidden />
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/** Compact certificate sheet with a girih seal and a "beta" ribbon. */
function BetaCertificateArt() {
  return (
    <svg viewBox="0 0 140 112" className="w-36 sm:w-40 shrink-0" aria-hidden focusable="false">
      <rect x="8" y="10" width="112" height="84" rx="8" fill="var(--theme-surface-hover)" stroke="var(--theme-border-card)" strokeWidth="2" />
      <rect x="18" y="20" width="92" height="64" rx="4" fill="none" stroke="var(--theme-border-card)" strokeDasharray="4 3" />
      <rect x="30" y="32" width="48" height="6" rx="3" fill="var(--theme-text-muted)" opacity="0.6" />
      <rect x="30" y="44" width="62" height="4" rx="2" fill="var(--theme-text-muted)" opacity="0.4" />
      <rect x="30" y="53" width="40" height="4" rx="2" fill="var(--theme-text-muted)" opacity="0.4" />
      <g transform="translate(96 72)">
        <path d="M-8 6 L-12 30 L0 24 L12 30 L8 6 Z" fill="#FF820E" />
        <circle r="17" fill="#0F766E" />
        <g fill="none" stroke="#FFF4DE" strokeWidth="1.6">
          <rect x="-8" y="-8" width="16" height="16" />
          <rect x="-8" y="-8" width="16" height="16" transform="rotate(45)" />
        </g>
      </g>
      <g transform="translate(14 4) rotate(-8)">
        <rect width="42" height="16" rx="8" fill="#FF820E" />
        <text x="21" y="11.5" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="9" fill="#152827">
          BETA
        </text>
      </g>
    </svg>
  );
}
