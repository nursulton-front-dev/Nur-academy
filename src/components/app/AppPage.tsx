import React from 'react';
import { Breadcrumbs, BreadcrumbItem } from './ui';

interface AppPageProps {
  children: React.ReactNode;
  /** Dashboard-width container (1360px) vs. standard content width (1100px). */
  wide?: boolean;
  className?: string;
}

/**
 * Consistent internal page container: centered, max-width capped, with the
 * standard horizontal/vertical padding used across every app surface. Keeps
 * content off the sidebar/topbar edges.
 */
export function AppPage({ children, wide = false, className = '' }: AppPageProps) {
  return (
    <div
      className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${className}`}
    >
      {children}
    </div>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

/**
 * Standard dashboard-style page header: controlled (not oversized) serif title,
 * muted description, optional trailing action. Replaces the old oversized
 * per-page headings so internal pages read as one product.
 */
export function PageHeader({ title, description, action, breadcrumbs }: PageHeaderProps) {
  return (
    <header className="mb-6 sm:mb-8 space-y-3">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-2" />}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-3xl font-bold leading-tight text-text-primary sm:text-[40px]">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-base text-text-secondary leading-relaxed">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}

export function PageContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`space-y-6 ${className}`}>{children}</div>;
}

interface ScreenHeaderProps {
  title: string;
  /** One-line summary; each item is shown once, separated by a small lozenge. */
  summary?: string[];
  action?: React.ReactNode;
}

/** Course-screen header: large title and a single summary line instead of stat cards. */
export function ScreenHeader({ title, summary, action }: ScreenHeaderProps) {
  return (
    <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-4xl font-bold leading-[1.1] text-text-primary sm:text-5xl">{title}</h1>
        {summary && summary.length > 0 && (
          <ul className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base text-text-secondary sm:text-lg">
            {summary.map((item, i) => (
              <li key={item} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-anor dark:bg-zar" />}
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
