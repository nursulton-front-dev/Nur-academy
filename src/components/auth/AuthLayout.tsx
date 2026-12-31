import React from 'react';

interface AuthLayoutProps {
  title: string;
  /** One short line under the title; omit when the title says it all. */
  description?: React.ReactNode;
  children: React.ReactNode;
  /** Line under the form, e.g. "Hisobingiz bormi? Kirish". */
  footer?: React.ReactNode;
}

/**
 * Shared frame for sign-in, sign-up and password recovery: a peshtoq — the
 * portal of a Samarkand madrasa. Velvet with gold embroidery all around, a
 * Bukhara suzani as the portal's border, and the form in the arched doorway.
 *  - sm+: framed portal in the middle of the page
 *  - phones: the doorway takes the full width, embroidery shows above the arch
 */
export default function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="baxmal zardozi naqsh-grow na-sans relative flex min-h-[calc(100dvh-4.875rem)] justify-center overflow-hidden [--zardozi-strength:0.42] sm:py-10">
      <div className="suzani-frame w-full max-w-[640px] self-start sm:bg-[#fffaf0] sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)]">
        <div className="bg-baxmal-deep/70 sm:bg-baxmal sm:shadow-[0_0_0_6px_var(--baxmal),0_0_0_7.5px_var(--zar)]">
          <Doorway />
          <div className="paper px-6 pb-10 sm:px-12">
            <h1 className="text-center text-[34px] font-bold leading-tight sm:text-[40px]">{title}</h1>
            {description && <p className="mt-2 text-center text-[15px] leading-relaxed text-text-secondary">{description}</p>}
            <div className="mt-6">{children}</div>
            {footer && <div className="mt-7 text-center text-[15px] text-text-secondary">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Pointed arch that opens the form panel, with a gold line following it. */
function Doorway() {
  return (
    <svg viewBox="0 0 492 132" className="block w-full text-[var(--theme-surface)]" aria-hidden focusable="false">
      <path d="M0 132V96C6 74 62 68 118 52 176 36 226 30 246 8c20 22 70 28 128 44 56 16 112 22 118 44v36Z" fill="none" stroke="var(--zar)" strokeWidth="2.500" transform="translate(0 -5)" />
      <path d="M0 133V100C6 80 62 74 118 58 176 42 226 36 246 14c20 22 70 28 128 44 56 16 112 22 118 42v33Z" fill="currentColor" />
      <image href="/brand/mark.svg" x="222" y="56" width="48" height="48" />
    </svg>
  );
}

/** "yoki" divider between the main action and Google. */
export function AuthDivider() {
  return (
    <div className="my-5 flex items-center gap-4" role="separator" aria-label="yoki">
      <span className="h-px flex-1 bg-border-card" />
      <span className="text-sm text-text-secondary">yoki</span>
      <span className="h-px flex-1 bg-border-card" />
    </div>
  );
}
