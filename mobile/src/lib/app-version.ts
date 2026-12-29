/**
 * Decides whether the installed app is too old, from the small file on the website (public/app-version.json).
 * Anything missing or malformed means "no update": a mistake in that file must never lock people out of the app.
 */
export type AppUpdate =
  | { state: 'none' }
  /** Too old to keep using. */
  | { state: 'required'; latest: string; store: string }
  /** A newer version exists, but this one still works. */
  | { state: 'available'; latest: string; store: string };

export const NO_UPDATE: AppUpdate = { state: 'none' };

const VERSION = /^\d+(\.\d+){0,3}$/;
const STORE_LINK = /^https:\/\/(play\.google\.com|apps\.apple\.com)\//;

const isVersion = (v: unknown): v is string => typeof v === 'string' && VERSION.test(v);

/** Negative when a is older than b, 0 when equal (1.0 equals 1.0.0), positive when newer. Compares numbers, so 1.10 > 1.9. */
export function compareVersions(a: string, b: string): number {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const diff = (x[i] ?? 0) - (y[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

export function decideUpdate(file: unknown, platform: string, installed: string | null): AppUpdate {
  if ((platform !== 'android' && platform !== 'ios') || !isVersion(installed)) return NO_UPDATE;
  const entry = (file as Record<string, unknown> | null)?.[platform] as Record<string, unknown> | null | undefined;
  if (!entry || typeof entry !== 'object') return NO_UPDATE;
  const { min, latest, store } = entry;
  // Without a working store link the Update button would lead nowhere, so nobody is asked to update.
  if (typeof store !== 'string' || !STORE_LINK.test(store)) return NO_UPDATE;
  if (isVersion(min) && compareVersions(installed, min) < 0) return { state: 'required', latest: isVersion(latest) ? latest : min, store };
  if (isVersion(latest) && compareVersions(installed, latest) < 0) return { state: 'available', latest, store };
  return NO_UPDATE;
}
