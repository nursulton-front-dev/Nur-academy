import React from 'react';
import { AuthIllustration, OrnamentStrip } from './AuthIllustration';

interface AuthLayoutProps {
  title: string;
  /** One short line under the title; omit when the title says it all. */
  description?: React.ReactNode;
  children: React.ReactNode;
  /** Line under the form, e.g. "Hisobingiz bormi? Kirish". */
  footer?: React.ReactNode;
}

/**
 * Shared frame for sign-in, sign-up and password recovery. It sits inside the
 * public Layout (one header, one footer). The form column has a fixed width and
 * a fixed top offset, so the title and first field land in exactly the same
 * place on every auth screen regardless of form length.
 *  - lg+: illustration left, form right (~420px)
 *  - <lg: ornament strip, then the form in one column
 */
export default function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="na-sans grid min-h-[calc(100dvh-4rem)] content-start bg-surface lg:content-stretch lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <AuthIllustration className="absolute inset-0 h-full w-full" />
      </div>
      <OrnamentStrip className="block lg:hidden" />

      <div className="px-5 pb-12 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pt-20">
        <div className="mx-auto w-full max-w-[420px]">
          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-text-primary sm:text-[34px]">{title}</h1>
          {description && <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{description}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-8 text-center text-[15px] text-text-secondary">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

/** "yoki" divider between the main action and Google. */
export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-4" role="separator" aria-label="yoki">
      <span className="h-px flex-1 bg-border-card" />
      <span className="text-sm text-text-secondary">yoki</span>
      <span className="h-px flex-1 bg-border-card" />
    </div>
  );
}
