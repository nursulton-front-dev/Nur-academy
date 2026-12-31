import React from 'react';

interface PageBandProps {
  title: string;
  /** Short line above or below the title. */
  lead?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  /** Matches the width of the content underneath. */
  width?: string;
}

/** Velvet heading of a top-level page, closed by a row of small arches. */
export default function PageBand({ title, lead, action, children, width = 'max-w-[1280px]' }: PageBandProps) {
  return (
    <header className="baxmal zardozi relative [--zardozi-strength:0.26]">
      <div className={`mx-auto w-full ${width} px-4 pb-14 pt-9 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0">
            <h1 className="text-[34px] font-bold leading-[1.1] sm:text-5xl">{title}</h1>
            {lead && <p className="mt-2.5 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">{lead}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>
      <div className="sharafa" aria-hidden />
    </header>
  );
}
