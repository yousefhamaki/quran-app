import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import * as Application from 'expo-application';
import { NO_UPDATE, decideUpdate, type AppUpdate } from '@/lib/app-version';
import { APP_VERSION_URL } from '@/lib/links';

const TIMEOUT_MS = 5000;

let current: AppUpdate = NO_UPDATE;
let running = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

/** Reads the file on the website. Any failure (offline, slow, bad content) counts as "no update". */
async function check() {
  if (Platform.OS === 'web' || running) return;
  running = true;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let next: AppUpdate = NO_UPDATE;
  try {
    const res = await fetch(APP_VERSION_URL, { signal: abort.signal, cache: 'no-store' });
    if (res.ok) next = decideUpdate(await res.json(), Platform.OS, Application.nativeApplicationVersion);
  } catch {
    /* the app stays usable */
  } finally {
    clearTimeout(timer);
    running = false;
  }
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  current = next;
  listeners.forEach(l => l());
}

/** What the last check found. */
export const useAppUpdate = () => useSyncExternalStore(subscribe, () => current, () => current);

/** Checks when the app opens and every time it comes back to the front. Used once, in the root layout. */
export function useAppUpdateCheck() {
  useEffect(() => {
    void check();
    const sub = AppState.addEventListener('change', s => { if (s === 'active') void check(); });
    return () => sub.remove();
  }, []);
}
