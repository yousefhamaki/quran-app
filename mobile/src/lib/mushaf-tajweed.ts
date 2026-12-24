/**
 * Pages of the tajweed mushaf (Hafs): the words of a page with their line numbers in the printed Madani mushaf and
 * their tajweed rules, from Quran.com.
 * (No imports on purpose, so this file can be unit-tested with plain Node.)
 */

/** What the reader needs to tell apart at a glance; several detailed rules share one colour. */
export type TajweedGroup = 'maddNecessary' | 'maddObligatory' | 'maddPermissible' | 'maddNatural' | 'ghunnah' | 'idgham' | 'qalqalah' | 'silent';

/** One colour per group, readable (≥ 3:1) on the light / dark paper. */
export const GROUP_COLORS: Record<TajweedGroup, { light: string; dark: string }> = {
  maddNecessary: { light: '#a3156b', dark: '#f04fa0' },
  maddObligatory: { light: '#dc3f78', dark: '#ffa3d4' },
  maddPermissible: { light: '#d0600a', dark: '#ffa657' },
  maddNatural: { light: '#a07400', dark: '#e6c84f' },
  ghunnah: { light: '#15803d', dark: '#6fd98a' },
  idgham: { light: '#7c3aed', dark: '#b79bff' },
  qalqalah: { light: '#1f78c8', dark: '#6fc3ff' },
  silent: { light: '#868686', dark: '#8b9690' },
};

export const GROUP_ORDER: TajweedGroup[] = ['maddNecessary', 'maddObligatory', 'maddPermissible', 'maddNatural', 'ghunnah', 'idgham', 'qalqalah', 'silent'];

/** Quran.com's rule names → group. The separated madd (munfasil) is a permissible one, the connected (muttasil) an obligatory one. */
export const RULE_GROUP: Record<string, TajweedGroup> = {
  madda_necessary: 'maddNecessary',
  madda_obligatory: 'maddObligatory',
  madda_obligatory_mottasel: 'maddObligatory',
  madda_obligatory_monfasel: 'maddPermissible',
  madda_permissible: 'maddPermissible',
  madda_normal: 'maddNatural',
  ghunnah: 'ghunnah',
  ikhafa: 'ghunnah',
  ikhafa_shafawi: 'ghunnah',
  iqlab: 'ghunnah',
  idgham_ghunnah: 'idgham',
  idgham_wo_ghunnah: 'idgham',
  idgham_shafawi: 'idgham',
  idgham_mutajanisayn: 'idgham',
  idgham_mutaqaribayn: 'idgham',
  qalaqah: 'qalqalah',
  ham_wasl: 'silent',
  laam_shamsiyah: 'silent',
  slnt: 'silent',
};

export interface Piece {
  text: string;
  group?: TajweedGroup;
}

const LEADING_MARKS = /^[\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed]+/;

/**
 * One word's markup (`<rule class=…>` tags, sometimes nested) → pieces that carry a colour group.
 * A vowel mark at the start of a piece belongs to the letter before it, so it moves there: a mark cut off from its letter
 * can be drawn on a dotted circle. A piece that is only marks (the small alef of a natural madd) keeps its colour.
 */
export function parseWordMarkup(markup: string): Piece[] {
  const pieces: Piece[] = [];
  const open: (TajweedGroup | undefined)[] = [];
  const clean = markup.replace(/&[a-z]+;/g, ''); // a stray HTML entity in the source data (32:3)
  for (const m of clean.matchAll(/<rule class=([^>]+)>|(<\/rule>)|<[^>]*>|([^<]+)/g)) {
    // A class that is not a tajweed rule ("custom-…") keeps the rule around it.
    if (m[1] !== undefined) open.push(RULE_GROUP[m[1]] ?? open[open.length - 1]);
    else if (m[2]) open.pop();
    else if (m[3]) {
      const group = open[open.length - 1];
      let text = m[3];
      const last = pieces[pieces.length - 1];
      const marks = LEADING_MARKS.exec(text)?.[0] ?? '';
      if (last && marks && (marks.length < text.length || !group)) {
        last.text += marks;
        text = text.slice(marks.length);
      }
      if (!text) continue;
      const before = pieces[pieces.length - 1];
      if (before && before.group === group) before.text += text;
      else pieces.push({ text, group });
    }
  }
  return pieces;
}

export interface PageWord {
  surah: number;
  ayah: number;
  /** The word's pieces; empty for the marker that ends an ayah. */
  pieces: Piece[];
  end: boolean;
}

/** A row of the page: a printed line, or the heading of a surah that begins there. */
export type PageRow = { kind: 'line'; line: number; words: PageWord[] } | { kind: 'surah'; surah: number };

export interface ApiPage {
  verses: { verse_key: string; words: { position: number; char_type_name: string; line_number: number; text_uthmani_tajweed: string }[] }[];
}

export const pageUrl = (page: number): string =>
  `https://api.quran.com/api/v4/verses/by_page/${page}?words=true&word_fields=text_uthmani_tajweed,line_number&per_page=50`;

/** Rows from top to bottom, broken into lines exactly where the printed mushaf breaks them. */
export function pageRows(data: ApiPage): PageRow[] {
  const rows: PageRow[] = [];
  for (const verse of data.verses) {
    const [surah, ayah] = verse.verse_key.split(':').map(Number);
    if (ayah === 1) rows.push({ kind: 'surah', surah });
    for (const w of verse.words) {
      const last = rows[rows.length - 1];
      const end = w.char_type_name === 'end';
      const word: PageWord = { surah, ayah, end, pieces: end ? [] : parseWordMarkup(w.text_uthmani_tajweed) };
      if (last?.kind === 'line' && last.line === w.line_number) last.words.push(word);
      else rows.push({ kind: 'line', line: w.line_number, words: [word] });
    }
  }
  return rows;
}

export const pieceText = (word: PageWord): string => word.pieces.map(p => p.text).join('');
