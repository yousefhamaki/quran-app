/**
 * Android draws every coloured piece of a word on its own, so Arabic letters lose their connection where the colour
 * changes. An invisible zero-width joiner on both sides of such a cut makes each letter keep its connected shape.
 * (No imports on purpose, so this file can be unit-tested with plain Node.)
 */
export interface Coloured<C> { text: string; color?: C }

const ZWJ = '\u200d';
/** Vowel marks and small Quran signs: they sit on a letter and do not interrupt the connection. */
const MARK = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7\u06e8\u06ea-\u06ed]/;
/** Letters that connect to the next one, and letters that only connect to the one before. */
const BOTH = /[\u0626\u0628\u062a-\u062e\u0633-\u063f\u0640-\u0647\u0649\u064a\u066e\u06cc]/;
const BEFORE = /[\u0622-\u0625\u0627\u0629\u062f-\u0632\u0648\u0671]/;
const ALEF = /[\u0622\u0623\u0625\u0627\u0671]/;

/** Colour changes stay where they are, except inside lam-alef: that is one shape, so it gets one colour. */
export function connectPieces<C>(pieces: Coloured<C>[]): Coloured<C>[] {
  // One unit per letter with its marks. Marks that have their own colour stay apart when their letter does not connect.
  const units: { letter: string; text: string; color?: C }[] = [];
  for (const { text, color } of pieces) {
    for (const ch of text) {
      const last = units[units.length - 1];
      if (last && MARK.test(ch) && last.color === color) last.text += ch;
      else units.push({ letter: MARK.test(ch) ? '' : ch, text: ch, color });
    }
  }
  const letters: typeof units = [];
  units.forEach((u, i) => {
    const last = letters[letters.length - 1];
    if (!u.letter && last) {
      const next = units.slice(i + 1).find(x => x.letter)?.letter ?? '';
      const base = letters.findLast(x => x.letter)?.letter ?? '';
      if (BOTH.test(base) && (BOTH.test(next) || BEFORE.test(next))) { last.text += u.text; return; }
    }
    letters.push({ ...u });
  });
  for (let i = 1; i < letters.length; i++) {
    const [lam, alef] = [letters[i - 1], letters[i]];
    if (lam.letter === '\u0644' && ALEF.test(alef.letter)) lam.color = alef.color = alef.color ?? lam.color;
  }

  const out: Coloured<C>[] = [];
  letters.forEach((u, i) => {
    const last = out[out.length - 1];
    if (last && last.color === u.color) { last.text += u.text; return; }
    const before = letters[i - 1]?.letter ?? '';
    const joined = !!last && BOTH.test(before) && (BOTH.test(u.letter) || BEFORE.test(u.letter));
    if (joined) last.text += ZWJ;
    out.push({ text: (joined ? ZWJ : '') + u.text, color: u.color });
  });
  return out;
}
