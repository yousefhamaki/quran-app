/**
 * Short tajweed lessons: for each rule, when it happens, how to say it, the letters involved and an example ayah.
 * The colours of the rules (the `cls`) are the ones the reader paints, so a lesson matches what the user sees.
 * (No imports on purpose, so this file can be unit-tested with plain Node.)
 */

export type LessonGroup = 'noon' | 'meem' | 'ghunnah' | 'qalqalah' | 'madd' | 'lam' | 'similar';

export interface Lesson {
  id: string;
  group: LessonGroup;
  /** Tajweed class of the reader's colouring (absent for rules the reader does not colour). */
  cls?: string;
  ar: string;
  en: string;
  /** The letters the rule is about, as written (space separated). */
  letters?: string;
  whenAr: string;
  whenEn: string;
  howAr: string;
  howEn: string;
  example: { surah: number; ayah: number; word: string };
}

export const GROUPS: { id: LessonGroup; ar: string; en: string }[] = [
  { id: 'noon', ar: 'أحكام النون الساكنة والتنوين', en: 'Noon sakinah and tanween' },
  { id: 'meem', ar: 'أحكام الميم الساكنة', en: 'Meem sakinah' },
  { id: 'ghunnah', ar: 'الغنة', en: 'Ghunnah' },
  { id: 'qalqalah', ar: 'القلقلة', en: 'Qalqalah' },
  { id: 'madd', ar: 'أحكام المد', en: 'Madd (lengthening)' },
  { id: 'lam', ar: 'اللام وهمزة الوصل', en: 'Lam and hamzat wasl' },
  { id: 'similar', ar: 'إدغام المتماثلين والمتقاربين', en: 'Merging similar letters' },
];

export const LESSONS: Lesson[] = [
  // ---- Noon sakinah and tanween
  {
    id: 'idhhar', group: 'noon', ar: 'الإظهار الحلقي', en: 'Idhhar (clear pronunciation)', letters: 'ء ه ع ح غ خ',
    whenAr: 'نون ساكنة أو تنوين، وبعدها حرف من حروف الحلق الستة.',
    whenEn: 'A noon sakinah or tanween followed by one of the six throat letters.',
    howAr: 'تُنطق النون واضحة من غير غنة ولا إدغام.',
    howEn: 'Say the noon clearly, with no ghunnah and no merging.',
    example: { surah: 2, ayah: 62, word: 'مَنْ آمَنَ' },
  },
  {
    id: 'idgham-ghunnah', group: 'noon', cls: 'idgham_ghunnah', ar: 'الإدغام بغنة', en: 'Idgham with ghunnah', letters: 'ي ن م و',
    whenAr: 'نون ساكنة أو تنوين في آخر الكلمة، وبعدها حرف من حروف (ينمو) في الكلمة التالية.',
    whenEn: 'A noon sakinah or tanween at the end of a word, followed by ي ن م or و at the start of the next word.',
    howAr: 'تُدمج النون في الحرف الذي بعدها مع غنة مقدارها حركتان.',
    howEn: 'The noon merges into the next letter, with a ghunnah of two counts.',
    example: { surah: 2, ayah: 8, word: 'مَن يَقُولُ' },
  },
  {
    id: 'idgham-no-ghunnah', group: 'noon', cls: 'idgham_wo_ghunnah', ar: 'الإدغام بلا غنة', en: 'Idgham without ghunnah', letters: 'ل ر',
    whenAr: 'نون ساكنة أو تنوين، وبعدها لام أو راء.',
    whenEn: 'A noon sakinah or tanween followed by lam or ra.',
    howAr: 'تُدمج النون في اللام أو الراء إدغامًا كاملًا من غير غنة.',
    howEn: 'The noon merges completely into the lam or ra, with no ghunnah.',
    example: { surah: 2, ayah: 5, word: 'مِّن رَّبِّهِمْ' },
  },
  {
    id: 'iqlab', group: 'noon', cls: 'iqlab', ar: 'الإقلاب', en: 'Iqlab (conversion)', letters: 'ب',
    whenAr: 'نون ساكنة أو تنوين، وبعدها باء.',
    whenEn: 'A noon sakinah or tanween followed by ba.',
    howAr: 'تُقلب النون ميمًا مخفاة مع غنة مقدارها حركتان.',
    howEn: 'The noon turns into a hidden meem, with a ghunnah of two counts.',
    example: { surah: 2, ayah: 27, word: 'مِن بَعْدِ' },
  },
  {
    id: 'ikhfa', group: 'noon', cls: 'ikhafa', ar: 'الإخفاء الحقيقي', en: 'Ikhfa (hiding)', letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك',
    whenAr: 'نون ساكنة أو تنوين، وبعدها حرف من خمسة عشر حرفًا.',
    whenEn: 'A noon sakinah or tanween followed by one of fifteen letters.',
    howAr: 'تُنطق النون بحالة بين الإظهار والإدغام، خفيفة وبغنة مقدارها حركتان.',
    howEn: 'The noon is said between clear and merged: light, with a ghunnah of two counts.',
    example: { surah: 2, ayah: 4, word: 'مِن قَبْلِكَ' },
  },
  // ---- Meem sakinah
  {
    id: 'ikhfa-shafawi', group: 'meem', cls: 'ikhafa_shafawi', ar: 'الإخفاء الشفوي', en: 'Ikhfa shafawi (labial hiding)', letters: 'ب',
    whenAr: 'ميم ساكنة وبعدها باء.',
    whenEn: 'A meem sakinah followed by ba.',
    howAr: 'تُخفى الميم عند الباء مع غنة مقدارها حركتان، وتنطبق الشفتان برفق.',
    howEn: 'The meem is hidden at the ba with a ghunnah of two counts; the lips meet gently.',
    example: { surah: 105, ayah: 4, word: 'تَرْمِيهِم بِحِجَارَةٍ' },
  },
  {
    id: 'idgham-shafawi', group: 'meem', cls: 'idgham_shafawi', ar: 'الإدغام الشفوي', en: 'Idgham shafawi (labial merging)', letters: 'م',
    whenAr: 'ميم ساكنة وبعدها ميم.',
    whenEn: 'A meem sakinah followed by another meem.',
    howAr: 'تُدمج الميم الأولى في الثانية مع غنة مقدارها حركتان.',
    howEn: 'The first meem merges into the second, with a ghunnah of two counts.',
    example: { surah: 2, ayah: 249, word: 'كَم مِّن' },
  },
  {
    id: 'idhhar-shafawi', group: 'meem', ar: 'الإظهار الشفوي', en: 'Idhhar shafawi (labial clarity)', letters: 'ا ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل ن ه و ي',
    whenAr: 'ميم ساكنة وبعدها أي حرف غير الباء والميم.',
    whenEn: 'A meem sakinah followed by any letter except ba and meem.',
    howAr: 'تُنطق الميم واضحة من غير غنة، مع الحذر من إخفائها إذا جاء بعدها واو أو فاء.',
    howEn: 'Say the meem clearly with no ghunnah, taking care not to hide it before waw or fa.',
    example: { surah: 2, ayah: 25, word: 'هُمْ فِيهَا' },
  },
  // ---- Ghunnah
  {
    id: 'ghunnah', group: 'ghunnah', cls: 'ghunnah', ar: 'الغنة', en: 'Ghunnah (nasal sound)', letters: 'نّ مّ',
    whenAr: 'كل نون أو ميم مشددة.',
    whenEn: 'Every noon or meem with a shaddah.',
    howAr: 'تُنطق بغنة كاملة مقدارها حركتان، يخرج صوتها من الخيشوم.',
    howEn: 'Said with a full ghunnah of two counts, the sound coming through the nose.',
    example: { surah: 2, ayah: 28, word: 'ثُمَّ' },
  },
  // ---- Qalqalah
  {
    id: 'qalqalah', group: 'qalqalah', cls: 'qalaqah', ar: 'القلقلة', en: 'Qalqalah (echo)', letters: 'ق ط ب ج د',
    whenAr: 'عندما يكون أحد حروف (قطب جد) ساكنًا، أو يُوقف عليه.',
    whenEn: 'When one of the letters ق ط ب ج د has a sukoon, or when you stop on it.',
    howAr: 'يُنطق الحرف باهتزاز خفيف وصدى قوي في مخرجه.',
    howEn: 'The letter is said with a light bounce and an echo at its point of articulation.',
    example: { surah: 112, ayah: 1, word: 'أَحَدٌ' },
  },
  // ---- Madd
  {
    id: 'madd-natural', group: 'madd', cls: 'madda_normal', ar: 'المد الطبيعي', en: 'Natural madd', letters: 'ا و ي',
    whenAr: 'حرف مد (ألف بعد فتحة، أو واو بعد ضمة، أو ياء بعد كسرة) ولا يأتي بعده همز ولا سكون.',
    whenEn: 'A madd letter (alif after a fatha, waw after a damma, ya after a kasra) with no hamza or sukoon after it.',
    howAr: 'يُمد حركتين فقط.',
    howEn: 'Lengthened by two counts only.',
    example: { surah: 2, ayah: 30, word: 'قَالَ' },
  },
  {
    id: 'madd-connected', group: 'madd', cls: 'madda_obligatory', ar: 'المد المتصل', en: 'Connected madd', letters: 'ا و ي + ء',
    whenAr: 'حرف مد يأتي بعده همزة في الكلمة نفسها.',
    whenEn: 'A madd letter followed by a hamza in the same word.',
    howAr: 'يُمد أربع أو خمس حركات.',
    howEn: 'Lengthened by four or five counts.',
    example: { surah: 110, ayah: 1, word: 'جَاءَ' },
  },
  {
    id: 'madd-separated', group: 'madd', cls: 'madda_permissible', ar: 'المد المنفصل والعارض', en: 'Separated madd and madd at a stop', letters: 'ا و ي',
    whenAr: 'حرف مد في آخر كلمة وبعده همزة في أول الكلمة التالية، أو حرف مد قبل حرف يُسكَّن للوقف.',
    whenEn: 'A madd letter ending a word with a hamza starting the next word, or a madd letter before a letter that is stopped on.',
    howAr: 'يجوز مده حركتين أو أربعًا أو ستًّا بحسب نوعه والرواية.',
    howEn: 'May be lengthened by two, four or six counts, depending on its kind and the recitation.',
    example: { surah: 108, ayah: 1, word: 'إِنَّا أَعْطَيْنَاكَ' },
  },
  {
    id: 'madd-necessary', group: 'madd', cls: 'madda_necessary', ar: 'المد اللازم', en: 'Necessary madd', letters: 'ا و ي + ّ',
    whenAr: 'حرف مد يأتي بعده حرف مشدد أو ساكن في الكلمة نفسها.',
    whenEn: 'A madd letter followed by a shaddah or sukoon in the same word.',
    howAr: 'يُمد ست حركات.',
    howEn: 'Lengthened by six counts.',
    example: { surah: 1, ayah: 7, word: 'الضَّالِّينَ' },
  },
  // ---- Lam and hamzat wasl
  {
    id: 'lam-shamsiyah', group: 'lam', cls: 'laam_shamsiyah', ar: 'اللام الشمسية', en: 'Lam shamsiyah (sun letters)', letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن',
    whenAr: 'لام (ال) التعريف إذا جاء بعدها حرف من الحروف الشمسية.',
    whenEn: 'The lam of "al" followed by one of the sun letters.',
    howAr: 'لا تُنطق اللام، ويُشدَّد الحرف الذي بعدها.',
    howEn: 'The lam is not pronounced and the next letter is doubled.',
    example: { surah: 91, ayah: 1, word: 'وَالشَّمْسِ' },
  },
  {
    id: 'hamzat-wasl', group: 'lam', cls: 'ham_wasl', ar: 'همزة الوصل', en: 'Hamzat wasl (connecting hamza)', letters: 'ا',
    whenAr: 'همزة في أول الكلمة تُنطق إذا بدأت بها فقط.',
    whenEn: 'A hamza at the start of a word that is pronounced only when you begin with it.',
    howAr: 'تسقط عند وصل الكلمة بما قبلها.',
    howEn: 'It drops out when the word is joined to the one before it.',
    example: { surah: 112, ayah: 2, word: 'اللَّهُ الصَّمَدُ' },
  },
  // ---- Similar letters
  {
    id: 'mutajanisayn', group: 'similar', cls: 'idgham_mutajanisayn', ar: 'إدغام المتجانسين', en: 'Idgham of letters from the same place', letters: 'د ت  ·  ط ت  ·  ذ ظ  ·  ب م',
    whenAr: 'حرفان يتفقان في المخرج ويختلفان في الصفة، أولهما ساكن وثانيهما متحرك.',
    whenEn: 'Two letters from the same point of articulation but with different qualities; the first is sakin, the second moves.',
    howAr: 'يُدمج الأول في الثاني.',
    howEn: 'The first letter merges into the second.',
    example: { surah: 2, ayah: 256, word: 'قَد تَّبَيَّنَ' },
  },
  {
    id: 'mutaqaribayn', group: 'similar', cls: 'idgham_mutaqaribayn', ar: 'إدغام المتقاربين', en: 'Idgham of letters from nearby places', letters: 'ق ك  ·  ل ر',
    whenAr: 'حرفان متقاربان في المخرج أو الصفة، أولهما ساكن وثانيهما متحرك.',
    whenEn: 'Two letters close in their point of articulation or qualities; the first is sakin, the second moves.',
    howAr: 'يُدمج الأول في الثاني.',
    howEn: 'The first letter merges into the second.',
    example: { surah: 77, ayah: 20, word: 'نَخْلُقكُّم' },
  },
];

/** Lessons of one group, in the order above. */
export const lessonsOf = (group: LessonGroup): Lesson[] => LESSONS.filter(l => l.group === group);

/** Lessons whose names, letters or text contain the query (Arabic with or without marks, or English). */
const fold = (s: string) =>
  s.toLowerCase().replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();

export function searchLessons(query: string, translate: (en: string) => string = () => ''): Lesson[] {
  const q = fold(query);
  if (!q) return LESSONS;
  return LESSONS.filter(l => [l.ar, l.en, l.whenAr, l.whenEn, l.howAr, l.howEn, l.letters ?? '', translate(l.en), translate(l.whenEn), translate(l.howEn)].some(x => fold(x).includes(q)));
}
