import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { xpService, xpForLevel, type XpEvent, type XpProfile } from '../lib/xpService';
import { DIAGNOSTIC_COMPLETED_EVENT } from '../lib/events';

export interface XpSnapshot {
  profile: XpProfile | null;
  events: XpEvent[];
  loading: boolean;
  /** XP still needed to reach the next level. */
  xpToNextLevel: number;
  /** 0..100 progress inside the current level band. */
  levelPercent: number;
  refresh: () => Promise<void>;
}

/**
 * The one place XP is read. The topbar badge, the XP panel and every XP figure
 * on course pages use this hook, so they always show the same number.
 */
export function useXpProfile(eventLimit = 5): XpSnapshot {
  const { user } = useAuth();
  const [profile, setProfile] = useState<XpProfile | null>(null);
  const [events, setEvents] = useState<XpEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    if (!user) {
      setProfile(null);
      setEvents([]);
      setLoading(false);
      return;
    }
    try {
      const [p, ev] = await Promise.all([
        xpService.getProfile(user.id),
        xpService.getRecentEvents(user.id, eventLimit),
      ]);
      // A response for a previous user (sign-out, account switch) is dropped.
      if (id !== requestId.current) return;
      setProfile(p);
      setEvents(ev);
    } catch (err) {
      console.error('[xp] profile load failed:', err);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [user, eventLimit]);

  useEffect(() => {
    refresh();
    const handler = () => {
      refresh();
    };
    window.addEventListener(DIAGNOSTIC_COMPLETED_EVENT, handler);
    return () => {
      window.removeEventListener(DIAGNOSTIC_COMPLETED_EVENT, handler);
      requestId.current += 1; // invalidate anything still in flight
    };
  }, [refresh]);

  const xp = profile?.xp ?? 0;
  const next = profile?.next_level_xp ?? 0;
  const bandStart = xpForLevel(profile?.level ?? 1);
  const span = Math.max(1, next - bandStart);
  const levelPercent = profile ? Math.min(100, Math.max(0, Math.round(((xp - bandStart) / span) * 100))) : 0;

  return {
    profile,
    events,
    loading,
    xpToNextLevel: Math.max(0, next - xp),
    levelPercent,
    refresh,
  };
}
