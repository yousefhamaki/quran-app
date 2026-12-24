import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Uniwind } from 'uniwind';
import { dictionaries, type Lang, type TKey } from '@/lib/i18n';
import { localized } from '@/lib/content-de';
import { RECITERS, TAFSIRS, migrateReciterId, normalizeReciterId, setTranslationEdition } from '@/lib/quran';
import { loadJSON, saveJSON } from '@/lib/storage';
import { snapFontSize } from '@/lib/mushaf-prefs';
import { DEFAULT_MUSHAF, normalizeMushaf, type MushafPrefs } from '@/lib/mushaf-prefs';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Settings {
  lang: Lang;
  reciter: string;
  tafsirId: number;
  speed: number;
  fontSize: number;
  showTranslation: boolean;
  /** AlQuran Cloud translation edition shown under each ayah. */
  translation: string;
  continuous: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: 'ar',
  reciter: RECITERS[0].id,
  tafsirId: TAFSIRS[0].id,
  speed: 1,
  fontSize: 30,
  showTranslation: true,
  translation: 'en.sahih',
  continuous: true,
};

interface SettingsContextValue {
  settings: Settings;
  isRTL: boolean;
  update: (patch: Partial<Settings>) => void;
  /** Replace everything at once (used when syncing from the server). */
  replace: (next: Settings) => void;
  /** Reciters the user pinned; shown first everywhere. Local to this device. */
  pinned: string[];
  togglePin: (reciterId: string) => void;
  /** Seconds of silence between ayahs (0 = normal playback). */
  gapSeconds: number;
  setGapSeconds: (seconds: number) => void;
  /** How many times each ayah plays: 1 = once, 0 = forever. */
  repeatTimes: number;
  setRepeatTimes: (times: number) => void;
  /** Memorize mode hides the Arabic text. */
  memorize: boolean;
  setMemorize: (on: boolean) => void;
  /** Keep going into the next surah when one finishes. */
  autoNextSurah: boolean;
  setAutoNextSurah: (on: boolean) => void;
  /** Colour the letters by tajweed rule. */
  tajweed: boolean;
  setTajweed: (on: boolean) => void;
  /** Highlight the word being recited while audio plays. */
  wordHighlight: boolean;
  setWordHighlight: (on: boolean) => void;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  /** How the Quran is shown (list or mushaf pages) and the mushaf look. Local to this device. */
  mushaf: MushafPrefs;
  setMushaf: (patch: Partial<MushafPrefs>) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  /** The app's bilingual content (names, rules, titles…) in the interface language; German falls back to English. */
  tx: (ar: string, en: string) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);
const KEY = 'quran.settings';

/** The translation that goes with an interface language, used until the reader picks another one. */
const LANG_TRANSLATION: Record<Lang, string> = { ar: 'en.sahih', en: 'en.sahih', de: 'de.bubenheim' };

/** Changing the interface language also switches the translation, unless the reader had chosen a different one. */
function withPatch(s: Settings, patch: Partial<Settings>): Settings {
  const next = { ...s, ...patch };
  if (patch.lang && !patch.translation && s.translation === LANG_TRANSLATION[s.lang]) next.translation = LANG_TRANSLATION[patch.lang];
  return next;
}

/** A persisted piece of device-local state. */
function useStored<T>(key: string, fallback: T, valid: (v: unknown) => boolean = () => true) {
  const [value, setValue] = useState<T>(() => {
    const v = loadJSON<T>(key, fallback);
    return valid(v) ? v : fallback;
  });
  const set = useCallback((next: T) => { setValue(next); saveJSON(key, next); }, [key]);
  return [value, set] as const;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    const stored = { ...DEFAULT_SETTINGS, ...loadJSON<Partial<Settings>>(KEY, {}) };
    setTranslationEdition(stored.translation);
    stored.fontSize = snapFontSize(stored.fontSize, DEFAULT_SETTINGS.fontSize);
    return { ...stored, reciter: normalizeReciterId(stored.reciter) };
  });
  const [pinned, setPinnedState] = useState<string[]>(() => [...new Set(loadJSON<string[]>('quran.pinnedReciters', []).map(migrateReciterId))].filter(id => RECITERS.some(r => r.id === id)));
  const [gapSeconds, setGapSeconds] = useStored<number>('quran.gapSeconds', 0, v => typeof v === 'number' && v >= 0 && v <= 60);
  const [repeatTimes, setRepeatTimes] = useStored<number>('quran.repeatTimes', 1, v => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 50);
  const [memorize, setMemorize] = useStored<boolean>('quran.memorize', false, v => typeof v === 'boolean');
  const [autoNextSurah, setAutoNextSurah] = useStored<boolean>('quran.autoNextSurah', false, v => typeof v === 'boolean');
  const [tajweed, setTajweed] = useStored<boolean>('quran.tajweed', false, v => typeof v === 'boolean');
  const [wordHighlight, setWordHighlight] = useStored<boolean>('quran.wordHighlight', true, v => typeof v === 'boolean');
  const [theme, setThemeState] = useStored<ThemeMode>('quran.theme', 'system', v => v === 'light' || v === 'dark' || v === 'system');

  useEffect(() => saveJSON(KEY, settings), [settings]);
  useEffect(() => { Uniwind.setTheme(theme); }, [theme]);

  const [mushaf, setMushafState] = useState<MushafPrefs>(() => normalizeMushaf(loadJSON<Partial<MushafPrefs>>('quran.mushaf', DEFAULT_MUSHAF)));
  const setMushaf = useCallback((patch: Partial<MushafPrefs>) => setMushafState(m => { const next = normalizeMushaf({ ...m, ...patch }); saveJSON('quran.mushaf', next); return next; }), []);
  const togglePin = useCallback((id: string) => {
    setPinnedState(p => {
      const next = p.includes(id) ? p.filter(x => x !== id) : [...p, id];
      saveJSON('quran.pinnedReciters', next);
      return next;
    });
  }, []);

  const update = useCallback((patch: Partial<Settings>) => setSettings(s => withPatch(s, patch)), []);
  const replace = useCallback((next: Settings) => setSettings({ ...DEFAULT_SETTINGS, ...next }), []);

  // The fetch layer reads the edition, so it is set before any child renders and fetches with it.
  setTranslationEdition(settings.translation);

  const tx = useCallback((ar: string, en: string) => localized(settings.lang, ar, en), [settings.lang]);
  const t = useCallback<SettingsContextValue['t']>(
    (key, vars) => {
      let text: string = dictionaries[settings.lang][key];
      if (vars) for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v));
      return text;
    },
    [settings.lang],
  );

  const value = useMemo(
    () => ({
      settings, isRTL: settings.lang === 'ar', update, replace, pinned, togglePin, gapSeconds, setGapSeconds, repeatTimes, setRepeatTimes,
      memorize, setMemorize, autoNextSurah, setAutoNextSurah, tajweed, setTajweed, wordHighlight, setWordHighlight, mushaf, setMushaf, theme, setTheme: setThemeState, t, tx,
    }),
    [settings, update, replace, pinned, togglePin, gapSeconds, setGapSeconds, repeatTimes, setRepeatTimes, memorize, setMemorize, autoNextSurah, setAutoNextSurah, tajweed, setTajweed, wordHighlight, setWordHighlight, mushaf, setMushaf, theme, setThemeState, t, tx],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
