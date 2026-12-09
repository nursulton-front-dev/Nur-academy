import { useEffect, useState } from 'react';
import { supabaseAnonKey, supabaseUrl } from '../lib/supabase';

let cached: Promise<boolean> | null = null;

/**
 * Whether Google sign-in is switched on in the Supabase project
 * (GET /auth/v1/settings → external.google). The button is hidden when the
 * provider is not configured, instead of failing after a click.
 * `null` while unknown.
 */
export function useGoogleAuthEnabled(): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    cached ??= fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseAnonKey } })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { external?: { google?: boolean } } | null) => Boolean(body?.external?.google))
      .catch((err: unknown) => {
        console.error('[auth] provider settings unavailable:', err);
        cached = null;
        return false;
      });
    cached.then((value) => active && setEnabled(value));
    return () => {
      active = false;
    };
  }, []);
  return enabled;
}
