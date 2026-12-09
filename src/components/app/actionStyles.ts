/**
 * Shared action styles for the learning surfaces. One orange primary action
 * per view (dark ink on orange), neutral secondary actions.
 */
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-[background-color,border-color,transform,box-shadow] duration-150 active:scale-[0.98] disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

// Disabled = its own colours, not transparency: secondary text on the hover surface stays
// readable (7.16:1 dark) while clearly inactive; translucent orange measured only 2.40:1.
const DISABLED_SOLID = 'disabled:bg-surface-hover disabled:text-text-secondary disabled:shadow-none disabled:border disabled:border-border-card';

export const primaryAction =
  `${BASE} ${DISABLED_SOLID} bg-cta text-cta-ink hover:bg-cta-hover shadow-[0_1px_0_rgba(21,40,39,0.12),0_6px_16px_-6px_rgba(255,130,14,0.45)] px-5 py-3 text-sm`;

export const secondaryAction =
  `${BASE} ${DISABLED_SOLID} border border-border-strong/60 bg-surface text-text-primary hover:border-progress hover:bg-progress-soft px-4 py-2.5 text-sm`;

/** Small text links: dark teal on white (readable), light teal in dark mode. */
export const textAction =
  'inline-flex items-center gap-1 rounded-md text-sm font-bold text-link underline-offset-4 hover:underline';

/** Text inputs shared by every form (auth, search, profile). */
export const inputBase =
  'w-full rounded-xl border bg-surface px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent-blue focus:ring-3 focus:ring-accent-blue/20 disabled:opacity-60';
export const inputOk = 'border-border-strong';
export const inputInvalid = 'border-error-red focus:border-error-red focus:ring-error-red/20';
