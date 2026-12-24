import { dailyAyah, type Ref } from './habit';

/** One ayah with the names of its surah. Plain `fetch` only, so widgets and reminders can use it in the background. */
export interface AyahText {
  ref: Ref;
  ar: string;
  en: string;
  surahAr: string;
  surahEn: string;
}

const BASE = 'https://api.alquran.cloud/v1';
const cache = new Map<string, AyahText>();

/** `en` holds the translation: English unless another AlQuran Cloud edition is asked for. */
export async function fetchAyahText(ref: Ref, edition = 'en.sahih'): Promise<AyahText> {
  const key = `${ref.surah}:${ref.ayah}`;
  const hit = cache.get(`${key}:${edition}`);
  if (hit) return hit;
  const res = await fetch(`${BASE}/ayah/${key}/editions/quran-uthmani,${edition}`);
  if (!res.ok) throw new Error(`ayah ${key}: ${res.status}`);
  const [ar, en] = (await res.json()).data as { text: string; surah: { name: string; englishName: string } }[];
  const value: AyahText = {
    ref,
    ar: ar.text.replace(/^﻿/, ''),
    en: en.text,
    surahAr: ar.surah.name,
    surahEn: ar.surah.englishName,
  };
  cache.set(`${key}:${edition}`, value);
  return value;
}

/** The ayah of `day`, or null when it cannot be fetched (offline). */
export async function ayahOfDayText(day: string, edition?: string): Promise<AyahText | null> {
  try {
    return await fetchAyahText(dailyAyah(day), edition);
  } catch {
    return null;
  }
}
