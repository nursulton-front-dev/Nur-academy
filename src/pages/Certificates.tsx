import React from 'react';
import { Link } from 'react-router-dom';
import PageBand from '../components/app/PageBand';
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
    <div className="na-sans">
      <Seo title="Sertifikatlar" description="Sultan’s Academy sertifikatlari" canonicalPath="/certificates" />
      <PageBand width="max-w-3xl" title="Sertifikatlar" />
      <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6">
        {!CERTIFICATES_ENABLED && (
          <section
            aria-labelledby="beta-heading"
            className="rounded-lg border border-border-card bg-surface p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 text-center sm:text-left"
          >
            <BetaCertificateArt />
            <div className="space-y-3">
              <h2 id="beta-heading" className="font-display text-2xl font-bold text-text-primary leading-snug">
                Platformaning beta bosqichida sertifikat berilmaydi
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Sultan’s Academy hozir sinov (beta) rejimida ishlamoqda. Bu butun platformaga tegishli: kursni toʻliq
                yakunlasangiz ham, hozircha sertifikat chiqarilmaydi. Sertifikat berish yoʻlga qoʻyilganda bu
                haqda shu sahifada xabar beramiz.
              </p>
              <div className="pt-2">
                <Link to="/courses" className={primaryAction}>
                  Kurslarga oʻtish
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/** Certificate sheet edged with jiyak and closed by the crowned pomegranate. */
function BetaCertificateArt() {
  return (
    <div className="relative w-44 shrink-0 border border-border-card bg-surface-hover px-5 pb-9 pt-6" aria-hidden>
      <div className="jiyak-thin absolute inset-x-0 top-0" />
      <div className="mx-auto h-2 w-24 bg-text-muted/50" />
      <div className="mx-auto mt-3 h-1.5 w-28 bg-text-muted/25" />
      <div className="mx-auto mt-2 h-1.5 w-20 bg-text-muted/25" />
      <img src="/brand/mark.svg" alt="" className="mx-auto mt-5 h-12 w-12" />
      <div className="jiyak-thin absolute inset-x-0 bottom-0" />
    </div>
  );
}
