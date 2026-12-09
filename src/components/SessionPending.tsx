import React from 'react';

/** Neutral placeholder while Supabase restores the session — neither guest nor user UI. */
export default function SessionPending() {
  return (
    <div className="na-sans flex min-h-[50vh] items-center justify-center" aria-busy="true" aria-label="Hisob tekshirilmoqda">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-border-card border-t-accent-blue" />
    </div>
  );
}
