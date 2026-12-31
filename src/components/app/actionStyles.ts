/**
 * Shared action styles. One filled action per view (lapis on light, light lapis
 * in the dark theme, gold on velvet), outlined secondary actions.
 */
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-md font-bold transition-[background-color,border-color,color] duration-150 disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

// Disabled = its own colours, not transparency, so the label stays readable.
const DISABLED_SOLID = 'disabled:bg-surface-hover disabled:text-text-secondary disabled:border-border-card';

export const primaryAction = `${BASE} ${DISABLED_SOLID} border border-transparent bg-cta text-cta-ink hover:bg-cta-hover px-6 py-3 text-[15px]`;

export const secondaryAction = `${BASE} ${DISABLED_SOLID} border border-border-strong bg-surface text-text-primary hover:border-accent-blue hover:text-accent-blue px-4 py-2.5 text-sm`;

/** Small text links. */
export const textAction =
  'inline-flex items-center gap-1 text-sm font-bold text-link underline decoration-gold-accent decoration-2 underline-offset-4 hover:decoration-current';

/** Text inputs shared by every form (auth, search, profile). */
export const inputBase =
  'w-full rounded-md border bg-surface px-4 py-3 text-[15px] text-text-primary placeholder:text-text-muted outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent-blue focus:ring-3 focus:ring-accent-blue/20 disabled:opacity-60';
export const inputOk = 'border-border-strong';
export const inputInvalid = 'border-error-red focus:border-error-red focus:ring-error-red/20';
