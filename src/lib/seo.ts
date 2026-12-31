// Central SEO configuration.
//
// NOTE: SITE_URL is the production origin used for absolute canonical/OG URLs.
// Override it per-environment with VITE_SITE_URL; the default is the intended
// production domain (change it once the real domain is live).
export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '')
  || 'https://nuracademy.uz';

export const SITE_NAME = 'Sultan’s Academy';

// Default OG/Twitter preview image (1200x630, same file as in index.html).
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-cover.png`;

// Platform-level default (brand). Used by the home page, the student cabinet and
// any page that doesn't set its own meta. Kept course-agnostic on purpose — the
// platform is bigger than a single course. Course pages override this with their
// own (search-optimised) meta via `courseSeo()`.
export const DEFAULT_SEO = {
  title: 'Sultan’s Academy — o‘qituvchilar uchun ta’lim platformasi',
  description:
    'Sultan’s Academy — o‘qituvchilar uchun onlayn ta’lim platformasi. Video darslar, amaliy testlar, mock imtihonlar va xatolar tahlili. Birinchi kurs: informatika attestatsiyasi.',
};

/**
 * Per-course SEO. The attestatsiya course KEEPS the "informatika attestatsiya"
 * search keyword in its title/description — that's how teachers find it on
 * Google. Other courses fall back to their DB title.
 *
 * Note: these refine the browser tab + JS-aware crawlers (Google). Non-JS
 * crawlers (Telegram, etc.) only read the static tags in index.html.
 */
export function courseSeo(
  slug: string | undefined,
  dbTitle: string | undefined
): { title: string; description: string; rawTitle: boolean } {
  if (slug === 'attestatsiya') {
    return {
      title: 'Informatika attestatsiyasiga tayyorgarlik | Sultan’s Academy',
      description:
        'Informatika o‘qituvchilari attestatsiyasiga tayyorgarlik: video darslar, mavzu testlari, mock imtihonlar, diagnostika va xatolar ustida ishlash. Sultan’s Academy.',
      rawTitle: true,
    };
  }
  return {
    title: dbTitle || 'Kurs',
    description:
      `${dbTitle || 'Kurs'} — Sultan’s Academy platformasida o‘qing: video darslar, testlar va imtihonlar.`,
    rawTitle: false,
  };
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
