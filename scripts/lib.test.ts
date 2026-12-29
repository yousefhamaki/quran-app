// Run with: node --test scripts/lib.test.ts   (or: npm run test:lib)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { parseTajweed, plainWords, tajweedColor, wordText } from '../src/lib/tajweed.ts';
import { activeWordAt, estimateSegments, normalizeSegments, wordWeight } from '../src/lib/wordtiming.ts';
import { FEATURED, HISN, allChapters, chapter, evening, morning, searchChapters } from '../src/lib/hisn.ts';
import { fontSizeFor, snapFontSize, textSizeOf } from '../src/lib/mushaf-prefs.ts';
import { HIZB_STARTS, annotate, annotationList, hizbOf, juzOf, pickPrompt, recordAnswer, scoreOf, weakest, weekCalendar } from '../src/lib/study.ts';
import { ALERT_KEYS, DEFAULT_ALERTS, NO_TUNE, countryMethod, distanceKm, extraTimes, normalizeAlerts, normalizeTune, setPrayerTune } from '../src/lib/prayer.ts';
import { INTERVALS, addDays, completeLearn, createPlan, daysBetween, dueCards, learnTask, planStats, rateCard, upcoming } from '../src/lib/hifz.ts';

// ---------------------------------------------------------------- tajweed
test('parseTajweed splits an ayah into words and keeps rule classes', () => {
  // Real text of 112:4 from the Quran.com API.
  const markup =
    'وَلَمْ يَك<tajweed class=idgham_wo_ghunnah>ُن ل</tajweed>َّهُ<tajweed class=madda_normal>ۥ</tajweed> كُفُوًا أَحَ<tajweed class=qalaqah>د</tajweed>ُۢ <span class=end>٤</span>';
  const words = parseTajweed(markup);
  assert.equal(words.length, 5, 'five words, like the five timing segments Quran.com publishes for 112:4');
  assert.equal(wordText(words[1]), 'يَكُن');
  assert.equal(wordText(words[2]), 'لَّهُۥ');
  assert.deepEqual(
    words[1].map(c => c.cls),
    [undefined, 'idgham_wo_ghunnah'],
  );
  assert.ok(words[4].some(c => c.cls === 'qalaqah'));
  assert.ok(!words.flat().some(c => c.text.includes('٤')), 'the verse-end number is dropped');
});

test('parseTajweed copes with nested tags and a stray closing tag (real data from 2:190)', () => {
  const markup =
    '<tajweed class=madda_obligatory>ُوٓ<tajweed class=slnt>اْ</tajweed>‌ۚ</tajweed> إِنَّ';
  const words = parseTajweed(markup);
  assert.equal(words.length, 2);
  assert.ok(!words.flat().some(c => c.text.includes('<') || c.text.includes('tajweed')), 'no markup leaks into the text');
  assert.ok(words[0].some(c => c.cls === 'slnt'), 'the inner rule wins for its own letters');
  assert.ok(words[0].some(c => c.cls === 'madda_obligatory'));
  assert.equal(parseTajweed('بت</tajweed> ا</tajweed>').length, 2, 'stray closing tags are ignored');
});

test('parseTajweed handles plain text and empty input', () => {
  assert.equal(parseTajweed('').length, 0);
  assert.equal(plainWords('قُلْ هُوَ  ٱللَّهُ أَحَدٌ').length, 4);
});

test('tajweedColor has separate light and dark colours and ignores unknown rules', () => {
  assert.notEqual(tajweedColor('qalaqah', false), tajweedColor('qalaqah', true));
  assert.equal(tajweedColor('nope', false), undefined);
  assert.equal(tajweedColor(undefined, true), undefined);
});

// ------------------------------------------------------------ word timing
test('normalizeSegments accepts numbers and numeric strings (Sudais sends strings)', () => {
  const segs = normalizeSegments([['0', '1', '100', '500'], [1, 2, 510, 910], ['bad'], null]);
  assert.deepEqual(segs, [
    { from: 0, to: 1, start: 100, end: 500 },
    { from: 1, to: 2, start: 510, end: 910 },
  ]);
  assert.deepEqual(normalizeSegments(undefined), []);
});

test('activeWordAt follows the recitation and never flickers in pauses', () => {
  const segs = normalizeSegments([[0, 1, 30, 390], [1, 2, 400, 790], [2, 3, 800, 1640]]);
  assert.equal(activeWordAt(segs, 0), -1, 'before the first word');
  assert.equal(activeWordAt(segs, 30), 0);
  assert.equal(activeWordAt(segs, 395), 0, 'in the gap the previous word stays lit');
  assert.equal(activeWordAt(segs, 400), 1);
  assert.equal(activeWordAt(segs, 1639), 2);
  assert.equal(activeWordAt(segs, 99999), 2, 'after the end the last word stays lit');
});

test('estimateSegments covers the audio, in order, proportional to word length', () => {
  const words = ['قُلْ', 'هُوَ', 'ٱللَّهُ', 'أَحَدٌ'];
  const segs = estimateSegments(words, 3000);
  assert.equal(segs.length, 4);
  for (let i = 1; i < segs.length; i++) assert.ok(segs[i].start >= segs[i - 1].end - 1, 'no overlap');
  assert.ok(segs[0].start > 0 && segs[3].end < 3000, 'a little silence at both ends');
  assert.ok(wordWeight('ٱللَّهُ') > wordWeight('هُوَ'));
  assert.deepEqual(estimateSegments([], 1000), []);
  assert.deepEqual(estimateSegments(words, 0), []);
});

// ------------------------------------------------------------------ hifz
test('date helpers', () => {
  assert.equal(addDays('2026-10-31', 1), '2026-11-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(daysBetween('2026-10-12', '2026-10-15'), 3);
  assert.equal(daysBetween('2026-10-15', '2026-10-12'), -3);
});

test('a plan hands out one new portion per day and schedules reviews', () => {
  const day1 = '2026-10-12';
  let plan = createPlan({ surah: 67, total: 30, pace: 5, today: day1 });
  assert.deepEqual(learnTask(plan, day1), { from: 1, to: 5 });
  assert.equal(dueCards(plan, day1).length, 0);

  plan = completeLearn(plan, day1);
  assert.equal(plan.nextAyah, 6);
  assert.equal(learnTask(plan, day1), null, 'only one new portion per day');
  assert.equal(dueCards(plan, day1).length, 0, 'the new card is not due the same day');

  const day2 = addDays(day1, 1);
  assert.deepEqual(learnTask(plan, day2), { from: 6, to: 10 });
  assert.equal(dueCards(plan, day2).length, 1, 'first review comes back the next day');
  assert.equal(dueCards(plan, day2)[0].from, 1);
});

test('ratings move cards between boxes using the intervals', () => {
  const today = '2026-10-12';
  let plan = completeLearn(createPlan({ surah: 1, total: 7, pace: 7, today }), today);
  const id = plan.cards[0].id;

  plan = rateCard(plan, id, 'good', '2026-10-13');
  assert.equal(plan.cards[0].box, 1);
  assert.equal(plan.cards[0].due, addDays('2026-10-13', INTERVALS[1]));

  plan = rateCard(plan, id, 'easy', '2026-10-15');
  assert.equal(plan.cards[0].box, 3, 'easy jumps two boxes');
  assert.equal(plan.cards[0].due, addDays('2026-10-15', INTERVALS[3]));

  plan = rateCard(plan, id, 'again', '2026-10-23');
  assert.equal(plan.cards[0].box, 0, 'again starts over');
  assert.equal(plan.cards[0].due, '2026-10-24');
  assert.equal(plan.cards[0].reviews, 3);

  for (let i = 0; i < 10; i++) plan = rateCard(plan, id, 'easy', '2026-11-01');
  assert.equal(plan.cards[0].box, INTERVALS.length - 1, 'capped at the last box');
});

test('missed days do not pile up new work, but overdue reviews stay due', () => {
  const start = '2026-10-12';
  let plan = completeLearn(createPlan({ surah: 67, total: 30, pace: 5, today: start }), start);
  const later = addDays(start, 10); // user disappeared for 10 days
  assert.deepEqual(learnTask(plan, later), { from: 6, to: 10 }, 'still just one portion');
  assert.equal(dueCards(plan, later).length, 1, 'the missed review is waiting');
  plan = rateCard(plan, plan.cards[0].id, 'good', later);
  assert.equal(dueCards(plan, later).length, 0);
});

test('the last portion is clamped to the end of the surah and the plan finishes', () => {
  let day = '2026-10-12';
  let plan = createPlan({ surah: 112, total: 4, pace: 3, today: day });
  plan = completeLearn(plan, day);
  day = addDays(day, 1);
  assert.deepEqual(learnTask(plan, day), { from: 4, to: 4 });
  plan = completeLearn(plan, day);
  const stats = planStats(plan, addDays(day, 1));
  assert.equal(stats.finished, true);
  assert.equal(stats.memorized, 4);
  assert.equal(stats.percent, 100);
  assert.equal(learnTask(plan, addDays(day, 2)), null);
});

test('starting in the middle of a surah and the stats / upcoming list', () => {
  const day = '2026-10-12';
  let plan = createPlan({ surah: 2, total: 286, start: 255, pace: 2, today: day });
  assert.deepEqual(learnTask(plan, day), { from: 255, to: 256 });
  plan = completeLearn(plan, day);
  const s = planStats(plan, day);
  assert.equal(s.covered, 32);
  assert.equal(s.memorized, 2);
  assert.equal(s.daysLeft, 15);
  assert.deepEqual(upcoming(plan, day), [{ due: '2026-10-13', count: 1 }]);
  assert.equal(createPlan({ surah: 1, total: 7, start: 99, pace: 0, today: day }).start, 7, 'start is clamped');
  assert.equal(createPlan({ surah: 1, total: 7, pace: 0, today: day }).pace, 1, 'pace is at least 1');
});

// ---------- habit ----------
import {
  AYAH_COUNTS, TOTAL_AYAHS, DAILY_AYAHS, locate, indexOf, createKhatmah, khatmahStats, markToday, addRead,
  recordDay, currentStreak, longestStreak, lastWeek, dailyAyah, addDays as hAddDays,
} from '../src/lib/habit.ts';

test('habit: ayah counts add up and locate/indexOf are inverse', () => {
  assert.equal(AYAH_COUNTS.length, 114);
  assert.equal(AYAH_COUNTS.reduce((a, b) => a + b, 0), TOTAL_AYAHS);
  assert.deepEqual(locate(0), { surah: 1, ayah: 1 });
  assert.deepEqual(locate(7), { surah: 2, ayah: 1 });
  assert.deepEqual(locate(TOTAL_AYAHS - 1), { surah: 114, ayah: 6 });
  for (const i of [0, 6, 7, 292, 1000, 6235]) {
    const r = locate(i);
    assert.equal(indexOf(r.surah, r.ayah), i);
  }
});

test('habit: daily ayahs all exist', () => {
  for (const [s, a] of DAILY_AYAHS) assert.ok(a >= 1 && a <= AYAH_COUNTS[s - 1], `${s}:${a}`);
  assert.deepEqual(dailyAyah('2026-10-15'), dailyAyah('2026-10-15'));
  assert.notDeepEqual(dailyAyah('2026-10-15'), dailyAyah('2026-10-16'));
});

test('habit: 30-day khatmah targets and catching up', () => {
  let k = createKhatmah({ days: 30, today: '2026-10-01' });
  let s = khatmahStats(k, '2026-10-01');
  assert.equal(s.day, 1);
  assert.equal(s.todayLeft, Math.ceil(TOTAL_AYAHS / 30));
  assert.deepEqual(s.portion?.from, { surah: 1, ayah: 1 });
  k = markToday(k, '2026-10-01');
  assert.equal(khatmahStats(k, '2026-10-01').todayLeft, 0);
  assert.equal(khatmahStats(k, '2026-10-01').portion, null);
  // skip two days: today's portion now includes the missed ones
  s = khatmahStats(k, '2026-10-04');
  assert.equal(s.day, 4);
  assert.equal(s.behind, Math.ceil(TOTAL_AYAHS * 3 / 30) - k.read);
  assert.equal(s.todayLeft, Math.ceil(TOTAL_AYAHS * 4 / 30) - k.read);
  // finish on the last day
  k = markToday(k, hAddDays('2026-10-01', 29));
  assert.equal(k.read, TOTAL_AYAHS);
  assert.ok(k.finishedOn);
  assert.equal(khatmahStats(k, hAddDays('2026-10-01', 29)).finished, true);
});

test('habit: reading ahead and past the planned period', () => {
  let k = createKhatmah({ days: 10, today: '2026-10-01' });
  k = addRead(k, 2000, '2026-10-01');
  assert.equal(khatmahStats(k, '2026-10-01').todayLeft, 0);
  assert.equal(khatmahStats(k, '2026-10-01').perDayNow, Math.ceil((TOTAL_AYAHS - 2000) / 10));
  const late = khatmahStats(createKhatmah({ days: 10, today: '2026-10-01' }), '2026-11-20');
  assert.equal(late.todayLeft, TOTAL_AYAHS);
  assert.equal(late.daysLeft, 0);
});

test('habit: streak', () => {
  let days: string[] = [];
  for (const d of ['2026-10-10', '2026-10-11', '2026-10-12', '2026-10-14', '2026-10-15']) days = recordDay(days, d);
  days = recordDay(days, '2026-10-15');
  assert.equal(days.length, 5);
  assert.equal(currentStreak(days, '2026-10-15'), 2);
  assert.equal(currentStreak(days, '2026-10-16'), 2); // yesterday still counts
  assert.equal(currentStreak(days, '2026-10-17'), 0);
  assert.equal(longestStreak(days), 3);
  assert.equal(lastWeek(days, '2026-10-15').filter(x => x.read).length, 5);
});

// ---------- juz ----------
import { JUZ_STARTS, juzSurahs, surahsOfJuz } from '../src/lib/juz.ts';

test('juz: surahs of a juz', () => {
  assert.equal(JUZ_STARTS.length, 30);
  assert.deepEqual(juzSurahs(1), [1, 2]);
  assert.deepEqual(juzSurahs(2), [2]);
  assert.deepEqual(juzSurahs(3), [2, 3]); // starts at 2:253, ends where 3:93 begins in juz 4
  assert.deepEqual(juzSurahs(30).slice(0, 3), [78, 79, 80]);
  assert.equal(juzSurahs(30).at(-1), 114);
  assert.deepEqual(juzSurahs(29).at(0), 67);
  assert.deepEqual(juzSurahs(29).at(-1), 77);
  assert.deepEqual(juzSurahs(0), []);
  // every surah belongs to at least one juz
  const all = surahsOfJuz(Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(all.length, 114);
  assert.deepEqual(surahsOfJuz([29, 30]).length, 114 - 66);
});

// ---------- hijri ----------
import { toHijri, fromHijri, monthLength, monthDays, shiftMonth, hijriOf, setHijriTable } from '../src/lib/hijri.ts';

test('hijri: known dates (tabular calendar is within a day of Umm al-Qura)', () => {
  // 1 Muharram 1447 was 26 or 27 June 2025; 1 Ramadan 1445 was 10 or 11 March 2024; 1 Ramadan 1447 ≈ 18 or 19 Feb 2026.
  const a = toHijri(2025, 6, 27);
  assert.ok(a.year === 1447 && a.month === 1 && a.day <= 2, JSON.stringify(a));
  const b = toHijri(2024, 3, 11);
  assert.ok(b.year === 1445 && b.month === 9 && b.day <= 2, JSON.stringify(b));
  const c = toHijri(2026, 2, 19);
  assert.ok(c.year === 1447 && c.month === 9 && c.day <= 2, JSON.stringify(c));
});

test('hijri: round trip and month lengths', () => {
  for (const [y, m, d] of [[2024, 1, 1], [2024, 2, 29], [2026, 10, 15], [2030, 12, 31], [1999, 7, 4]]) {
    const h = toHijri(y, m, d);
    assert.deepEqual(fromHijri(h.year, h.month, h.day), { y, m, d });
  }
  assert.equal(monthLength(1447, 1), 30);
  assert.equal(monthLength(1447, 2), 29);
  const days = monthDays(1447, 9);
  assert.equal(days.length, monthLength(1447, 9));
  assert.equal(days[0].day, 1);
  assert.deepEqual(shiftMonth(1447, 12, 1), { year: 1448, month: 1 });
  assert.deepEqual(shiftMonth(1447, 1, -1), { year: 1446, month: 12 });
});

test('hijri: adjust shifts by whole days', () => {
  const base = toHijri(2026, 2, 19);
  const plus = toHijri(2026, 2, 19, 1);
  assert.equal(plus.day, base.day === monthLength(base.year, base.month) ? 1 : base.day + 1);
  assert.deepEqual(hijriOf(new Date(2026, 1, 19)), base);
});

// ---------- prayer ----------
import { timesFor, nextPrayer, qiblaBearing, distanceToKaaba, turnToward, countdown } from '../src/lib/prayer.ts';

test('prayer: Makkah times are in the right order and Qibla points at the Kaaba', () => {
  const mecca = { lat: 21.4225, lng: 39.8262 };
  const day = new Date(2026, 5, 21, 12);
  const t = timesFor(mecca, day, 'UmmAlQura', 'shafi');
  const order = [t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].map(d => d.getTime());
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(distanceToKaaba(mecca) < 1);
  // From Cairo the Qibla is south-east (~136 degrees)
  const cairo = { lat: 30.0444, lng: 31.2357 };
  const q = qiblaBearing(cairo);
  assert.ok(q > 130 && q < 142, String(q));
  assert.ok(distanceToKaaba(cairo) > 1100 && distanceToKaaba(cairo) < 1300);
  assert.equal(turnToward(350, 10), 20);
  assert.equal(turnToward(10, 350), -20);
});

test('prayer: next prayer rolls over to tomorrow after Isha', () => {
  const cairo = { lat: 30.0444, lng: 31.2357 };
  const noon = new Date(2026, 9, 15, 12, 0);
  const n1 = nextPrayer(cairo, noon, 'Egyptian', 'shafi');
  assert.ok(['dhuhr', 'asr'].includes(n1.name));
  const late = new Date(2026, 9, 15, 23, 59);
  const n2 = nextPrayer(cairo, late, 'Egyptian', 'shafi');
  assert.equal(n2.name, 'fajr');
  assert.ok(n2.at.getTime() > late.getTime());
  assert.deepEqual(countdown(125 * 60_000), { h: 2, m: 5 });
});

// ---------- adhkar ----------
import { CATEGORIES, refsLabel, totalCount } from '../src/lib/adhkar.ts';

test('adhkar: every Quran reference exists and every item has content', () => {
  for (const c of CATEGORIES) {
    assert.ok(c.items.length > 0);
    for (const i of c.items) {
      assert.ok(i.count >= 1);
      assert.ok(i.ar || i.refs?.length, `${c.id}/${i.id} has no content`);
      for (const r of i.refs ?? []) assert.ok(r.ayah >= 1 && r.ayah <= AYAH_COUNTS[r.surah - 1], `${c.id}/${i.id} ${r.surah}:${r.ayah}`);
    }
  }
  assert.equal(refsLabel([{ surah: 2, ayah: 285 }, { surah: 2, ayah: 286 }]), '2:285-286');
  assert.equal(refsLabel([{ surah: 2, ayah: 255 }]), '2:255');
  assert.equal(totalCount(CATEGORIES.find(c => c.id === 'after-prayer')!), 3 + 1 + 33 + 33 + 34 + 1 + 1);
});

// ---------- whole-surah reciters ----------
import { SURAH_RECITERS, isSurahReciterId, surahAudioUrl, surahReciterOf } from '../src/lib/surah-reciters.ts';

test('surah reciters: ids, urls and sizes', () => {
  assert.equal(SURAH_RECITERS.length, 28);
  assert.equal(new Set(SURAH_RECITERS.map(r => r.key)).size, 28, 'keys are unique');
  assert.ok(isSurahReciterId('surah:alafasy'));
  assert.ok(!isSurahReciterId('Alafasy_128kbps'));
  assert.equal(surahAudioUrl('surah:alafasy', 112), 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/112.mp3');
  assert.equal(surahAudioUrl('surah:alafasy', 1), 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.mp3');
  assert.equal(surahAudioUrl('Alafasy_128kbps', 1), null);
  assert.equal(surahReciterOf('surah:nope'), undefined);
  for (const r of SURAH_RECITERS) {
    assert.ok(r.base.startsWith('https://') && r.base.endsWith('/'), r.key);
    assert.ok(r.mb > 100 && r.mb < 6000, `${r.key} ${r.mb} MB`);
  }
});

// ---------- prayer dashboard ----------
import { prayerWindow, cornerPrayers, formatHMS } from '../src/lib/prayer.ts';

test('prayer window: previous, next and progress', () => {
  const cairo = { lat: 30.0444, lng: 31.2357 };
  const noon = new Date(2026, 9, 15, 15, 0);
  const w = prayerWindow(cairo, noon, 'Egyptian', 'shafi');
  assert.ok(w.prev.at.getTime() <= noon.getTime() && w.next.at.getTime() > noon.getTime());
  assert.ok(w.elapsed > 0 && w.elapsed < 1);
  // before Fajr the previous prayer is yesterday's Isha
  const night = new Date(2026, 9, 15, 2, 0);
  const wn = prayerWindow(cairo, night, 'Egyptian', 'shafi');
  assert.equal(wn.prev.name, 'isha');
  assert.equal(wn.next.name, 'fajr');
  assert.ok(wn.prev.at.getTime() < night.getTime());
  // after Isha: next is tomorrow's Fajr
  const late = prayerWindow(cairo, new Date(2026, 9, 15, 23, 50), 'Egyptian', 'shafi');
  assert.equal(late.next.name, 'fajr');
});

test('prayer corners and countdown text', () => {
  assert.deepEqual(cornerPrayers('asr'), ['fajr', 'dhuhr', 'maghrib', 'isha']);
  assert.deepEqual(cornerPrayers('fajr'), ['dhuhr', 'asr', 'maghrib', 'isha']);
  assert.equal(formatHMS(6_470_000), '1:47:50');
  assert.equal(formatHMS(59_000), '0:00:59');
  assert.equal(formatHMS(0), '0:00:00');
});

// ---------- iqama, ishraq, night ----------
import { IQAMA_DEFAULTS, addMinutes, ishraqAt, nightTimes } from '../src/lib/prayer.ts';

test('prayer: iqama, ishraq and the night', () => {
  const cairo = { lat: 30.0444, lng: 31.2357 };
  const day = new Date(2026, 9, 15, 12);
  const t = timesFor(cairo, day, 'Egyptian', 'shafi');
  assert.equal(addMinutes(t.fajr, IQAMA_DEFAULTS.fajr).getTime() - t.fajr.getTime(), 25 * 60_000);
  assert.equal(ishraqAt(t.sunrise).getTime() - t.sunrise.getTime(), 20 * 60_000);
  const n = nightTimes(cairo, day, 'Egyptian', 'shafi');
  assert.ok(n.midnight.getTime() > t.maghrib.getTime() && n.lastThird.getTime() > n.midnight.getTime());
  const tomorrowFajr = timesFor(cairo, new Date(2026, 9, 16, 12), 'Egyptian', 'shafi').fajr;
  assert.ok(n.lastThird.getTime() < tomorrowFajr.getTime());
  // the middle is really the middle
  const half = (tomorrowFajr.getTime() - t.maghrib.getTime()) / 2;
  assert.ok(Math.abs(n.midnight.getTime() - t.maghrib.getTime() - half) < 1000);
});

// ---------- completed khatmahs ----------
import { archiveKhatmah, completedList, takenDays, daysEarly, plannedPortion } from '../src/lib/habit.ts';

test('habit: history of completed khatmahs', () => {
  let k = createKhatmah({ days: 30, today: '2026-01-01' });
  assert.deepEqual(archiveKhatmah([], k), [], 'unfinished is not archived');
  k = addRead(k, TOTAL_AYAHS, '2026-01-25');
  assert.equal(k.finishedOn, '2026-01-25');
  const h1 = archiveKhatmah([], k);
  assert.equal(h1.length, 1);
  assert.equal(archiveKhatmah(h1, k).length, 1, 'archiving twice adds it once');
  assert.equal(takenDays(h1[0]), 25);
  assert.equal(daysEarly(h1[0]), 5);
  let k2 = createKhatmah({ days: 10, today: '2026-03-01' });
  k2 = addRead(k2, TOTAL_AYAHS, '2026-03-13');
  const list = completedList(h1, k2);
  assert.equal(list.length, 2);
  assert.equal(list[0].finishedOn, '2026-03-13', 'newest first');
  assert.equal(daysEarly(list[0]), -3);
});

test('habit: planned portion for reminders', () => {
  const k = createKhatmah({ days: 30, today: '2026-01-01' });
  const day1 = plannedPortion(k, 1)!;
  assert.deepEqual(day1.from, { surah: 1, ayah: 1 });
  assert.equal(day1.count, Math.ceil(TOTAL_AYAHS / 30));
  const day2 = plannedPortion(k, 2)!;
  assert.equal(indexOf(day2.from.surah, day2.from.ayah), day1.count);
  // if you are ahead, the portion starts at what you have read
  const ahead = plannedPortion(k, 2, 300)!;
  assert.equal(indexOf(ahead.from.surah, ahead.from.ayah), 300);
  assert.equal(plannedPortion(k, 2, 1000), null, 'already read past that day');
  assert.equal(plannedPortion(k, 31, TOTAL_AYAHS), null);
});

// ---------- mushaf pages ----------
import { PAGE_STARTS, TOTAL_PAGES, pageOfIndex, pageRange } from '../src/lib/mushaf.ts';

test('mushaf: 604 pages tile all 6236 ayahs', () => {
  assert.equal(PAGE_STARTS.length, TOTAL_PAGES);
  assert.equal(PAGE_STARTS[0], 0);
  for (let i = 1; i < PAGE_STARTS.length; i++) assert.ok(PAGE_STARTS[i] > PAGE_STARTS[i - 1], `page ${i + 1}`);
  let total = 0;
  for (let p = 1; p <= TOTAL_PAGES; p++) { const [a, b] = pageRange(p); total += b - a; }
  assert.equal(total, TOTAL_AYAHS);
  assert.equal(pageOfIndex(0), 1);
  assert.equal(pageOfIndex(TOTAL_AYAHS - 1), 604);
  // Ayat al-Kursi (2:255) is on page 42 of the Madinah mushaf; the opening of Al-Baqarah (2:1) on page 2
  assert.equal(pageOfIndex(indexOf(2, 255)), 42);
  assert.equal(pageOfIndex(indexOf(2, 1)), 2);
  assert.equal(pageOfIndex(indexOf(112, 1)), 604);
  for (const i of [0, 7, 1000, 3000, 6235]) { const p = pageOfIndex(i); const [a, b] = pageRange(p); assert.ok(i >= a && i < b); }
});

// ---------- mushaf preferences ----------
import { DEFAULT_MUSHAF, normalizeMushaf, stepFont, FONT_MIN, FONT_MAX } from '../src/lib/mushaf-prefs.ts';

test('mushaf prefs: validation and text size steps', () => {
  assert.deepEqual(normalizeMushaf(null), DEFAULT_MUSHAF);
  assert.deepEqual(normalizeMushaf({ view: 'mushaf2', numberColor: 'red', wide: true }), { ...DEFAULT_MUSHAF, view: 'mushaf2', numberColor: 'red', wide: true });
  assert.equal(normalizeMushaf({ view: 'nope' as never }).view, 'list');
  assert.equal(normalizeMushaf({ numberColor: 'pink' as never }).numberColor, 'gold');
  assert.equal(stepFont(32, 1), 34);
  assert.equal(stepFont(FONT_MIN, -1), FONT_MIN);
  assert.equal(stepFont(FONT_MAX, 1), FONT_MAX);
});

// ---------- feature search ----------
import { FEATURES, searchFeatures, normalizeQuery } from '../src/lib/features.ts';

test('feature search: finds features in both languages', () => {
  assert.equal(new Set(FEATURES.map(f => f.id)).size, FEATURES.length, 'ids are unique');
  assert.equal(searchFeatures('').length, 0);
  assert.equal(searchFeatures('sleep')[0].id, 'sleep-timer');
  assert.equal(searchFeatures('نوم')[0].id, 'sleep-timer');
  assert.equal(searchFeatures('تحميل')[0].kind ?? searchFeatures('تحميل')[0].target.kind, 'downloads');
  assert.ok(searchFeatures('download').some(f => f.id === 'download-all'));
  assert.equal(searchFeatures('اذكار')[0].id, 'adhkar', 'alef shapes are ignored');
  assert.equal(searchFeatures('أَذْكَار')[0].id, 'adhkar', 'diacritics are ignored');
  assert.equal(searchFeatures('qibla')[0].target.kind, 'page');
  assert.ok(searchFeatures('prayer').length >= 3);
  assert.equal(searchFeatures('zzzzz').length, 0);
  assert.equal(normalizeQuery('  ÁrAbic  ').length > 0, true);
  // every target page param is a real inner tab
  for (const f of FEATURES) if (f.target.kind === 'page' && f.target.param) {
    const ok = { daily: ['reading', 'khatmah', 'completed'], prayer: ['now', 'times', 'qibla', 'settings'], adhkar: ['khatm'] }[f.target.page as 'daily' | 'prayer' | 'adhkar'];
    assert.ok(ok?.includes(f.target.param), `${f.id}: ${f.target.page}/${f.target.param}`);
  }
});

// ---------------------------------------------------------------- study tools
test('hizb starts: 60 of them, every odd one is a juz start', () => {
  assert.equal(HIZB_STARTS.length, 60);
  JUZ_STARTS.forEach((j, i) => assert.deepEqual(HIZB_STARTS[i * 2], j, `juz ${i + 1}`));
  assert.equal(hizbOf(1, 1), 1);
  assert.equal(hizbOf(2, 74), 1);
  assert.equal(hizbOf(2, 75), 2);
  assert.equal(hizbOf(114, 6), 60);
  assert.equal(juzOf(2, 142), 2);
  assert.equal(juzOf(114, 1), 30);
});

test('annotations set, merge and clear', () => {
  let a = annotate({}, 2, 255, { color: 'green' });
  a = annotate(a, 2, 255, { note: '  Ayat al-Kursi ' });
  assert.deepEqual(a['2:255'], { color: 'green', note: 'Ayat al-Kursi' });
  a = annotate(a, 2, 255, { color: null });
  assert.deepEqual(a['2:255'], { note: 'Ayat al-Kursi' });
  a = annotate(a, 1, 1, { color: 'blue' });
  assert.deepEqual(annotationList(a).map(x => `${x.surah}:${x.ayah}`), ['1:1', '2:255']);
  a = annotate(a, 2, 255, { note: '' });
  assert.equal('2:255' in a, false);
});

test('self-test records mistakes, ranks the weakest and favours them', () => {
  let m = recordAnswer({}, 67, 3, false, '2026-10-12');
  m = recordAnswer(m, 67, 3, true, '2026-10-13');
  m = recordAnswer(m, 67, 5, false, '2026-10-13');
  assert.deepEqual(m['67:3'], { seen: 2, missed: 1, last: '2026-10-13' });
  assert.deepEqual(weakest(m).map(x => x.ayah), [5, 3]);
  const range = { surah: 67, from: 1, to: 6 };
  // Prompt 4 hides ayah 5 (missed) and prompt 2 hides ayah 3: with weights 1,3,1,3,1 a roll of 0 lands on the first.
  assert.equal(pickPrompt(range, {}, () => 0), 1);
  assert.equal(pickPrompt(range, m, () => 0.99), 5);
  assert.equal(pickPrompt({ surah: 1, from: 3, to: 3 }, {}, () => 0.5), 3);
  assert.deepEqual(scoreOf(4, 3), { asked: 4, correct: 3, percent: 75 });
});

test('weekly review calendar counts overdue cards today', () => {
  const cards = [{ due: '2026-10-10' }, { due: '2026-10-12' }, { due: '2026-10-14' }, { due: '2026-10-14' }, { due: '2026-10-30' }];
  const cal = weekCalendar(cards, '2026-10-12', addDays);
  assert.equal(cal.length, 7);
  assert.deepEqual(cal.map(d => d.count), [2, 0, 2, 0, 0, 0, 0]);
  assert.equal(cal[0].isToday, true);
});

// ---------------------------------------------------------------- prayer alerts
test('alerts: five prayers on by default, extras opt in, old saves are merged', () => {
  assert.equal(ALERT_KEYS.length, 8);
  assert.deepEqual(Object.entries(DEFAULT_ALERTS).filter(([, on]) => on).map(([k]) => k), ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
  const merged = normalizeAlerts({ fajr: false, qiyam: true, bogus: true, asr: 'yes' as unknown as boolean });
  assert.equal(merged.fajr, false);
  assert.equal(merged.qiyam, true);
  assert.equal(merged.asr, true, 'a non-boolean value falls back to the default');
  assert.equal('bogus' in merged, false);
  assert.deepEqual(normalizeAlerts(undefined), DEFAULT_ALERTS);
});

test('extra alert times: Ishraq is 20 minutes after sunrise', () => {
  const sunrise = new Date('2026-10-15T03:30:00Z');
  const lastThird = new Date('2026-10-15T23:10:00Z');
  const t = extraTimes({ fajr: sunrise, sunrise, dhuhr: sunrise, asr: sunrise, maghrib: sunrise, isha: sunrise }, lastThird);
  assert.equal(t.sunrise.getTime(), sunrise.getTime());
  assert.equal(t.ishraq.getTime() - sunrise.getTime(), 20 * 60_000);
  assert.equal(t.qiyam.getTime(), lastThird.getTime());
});

// ---------------------------------------------------------------- text sizes
test('four text sizes per platform, stored sizes snap to the nearest', () => {
  assert.deepEqual((['small', 'normal', 'big', 'huge'] as const).map(s => fontSizeFor(s, 32)), [26, 32, 40, 50]);
  assert.deepEqual((['small', 'normal', 'big', 'huge'] as const).map(s => fontSizeFor(s, 30)), [24, 30, 38, 46]);
  assert.equal(textSizeOf(32, 32), 'normal');
  assert.equal(textSizeOf(20, 32), 'small');
  assert.equal(textSizeOf(56, 32), 'huge');
  assert.equal(textSizeOf(37, 32), 'big', '37 is closer to 40 than to 32');
  assert.equal(textSizeOf(35, 32), 'normal');
  assert.equal(snapFontSize(34, 32), 32);
  assert.equal(snapFontSize(NaN, 30), 30);
});

// ---------------------------------------------------------------- Hisn al-Muslim adhkar
test('Hisn al-Muslim: the complete book, 132 chapters', () => {
  assert.equal(HISN.length, 132);
  assert.ok(HISN.reduce((n, c) => n + c.items.length, 0) >= 260);
  for (const c of HISN) {
    assert.ok(c.ar.length > 0, `chapter ${c.id} has a title`);
    assert.ok(c.items.length > 0, `chapter ${c.id} has items`);
    for (const i of c.items) {
      assert.ok(i.ar.length > 3 && i.count >= 1, `chapter ${c.id} item`);
      assert.ok(!/\(\(|\)\)/.test(i.ar), 'the book markers (( )) are removed');
    }
  }
  assert.equal(HISN[0].id, 1);
  assert.equal(allChapters().length, 132);
  for (const f of FEATURED) assert.ok(chapter(f.id).items.length > 0, `featured ${f.id}`);
});

test('morning and evening each leave out the items of the other', () => {
  const m = morning().items, e = evening().items;
  assert.equal(HISN[0].items.length, 24);
  assert.equal(m.length, 23, 'the evening-only item is left out');
  assert.equal(e.length, 21, 'the three morning-only items are left out');
  assert.ok(m.every(i => !/\(([^()]*)إذا أمسى([^()]*)\)\s*\.?\s*$/.test(i.ar ?? '')), 'no evening-only note in the morning list');
  assert.ok(e.every(i => !/\(([^()]*)إذا أصبح([^()]*)\)\s*\.?\s*$/.test(i.ar ?? '')), 'no morning-only note in the evening list');
  // The ayat al-kursi item opens both lists.
  assert.ok(m[0].ar!.includes('الْحَيُّ الْقَيُّومُ') && e[0].ar!.includes('الْحَيُّ الْقَيُّومُ'));
});

test('searching the adhkar ignores diacritics and letter forms', () => {
  assert.ok(searchChapters('الصباح').some(c => c.id === 'hisn-1'));
  assert.ok(searchChapters('دعاء الكرب').length >= 1);
  assert.ok(searchChapters('اللهم عافني').length >= 1, 'finds text inside items');
  assert.equal(searchChapters('').length, 132);
});

// ---------------------------------------------------------------- Hijri dates from the network
test('real Hijri dates win over the calculated ones, and adjust still shifts them', () => {
  setHijriTable({});
  const calculated = toHijri(2026, 11, 2);
  assert.equal(calculated.day, 21, 'the tabular calendar is a day behind the real one here');
  // Real dates (Umm al-Qura): 1 Jumada al-Awwal 1448 is 12 October 2026, so 2 November is the 22nd.
  const table: Record<string, [number, number, number]> = {};
  for (let d = 12; d <= 31; d++) table[`2026-10-${d}`] = [1448, 5, d - 11];
  for (let d = 1; d <= 3; d++) table[`2026-11-${String(d).padStart(2, '0')}`] = [1448, 5, d + 20];
  setHijriTable(table);
  assert.deepEqual(toHijri(2026, 11, 2), { year: 1448, month: 5, day: 22 });
  assert.equal(toHijri(2026, 11, 2, 1).day, 23, 'the user adjustment moves it a day');
  assert.equal(monthDays(1448, 5)[0].iso, '2026-10-12');
  assert.equal(monthDays(1448, 5).length, 30, 'month length falls back to the calculated one without day 29/30');
  setHijriTable({});
  assert.equal(toHijri(2026, 11, 2).day, 21, 'an empty table goes back to the calculation');
});

// ---------------------------------------------------------------- method by country and adjustments
test('the calculation method follows the country', () => {
  assert.equal(countryMethod('EG'), 'Egyptian');
  assert.equal(countryMethod('eg'), 'Egyptian');
  assert.equal(countryMethod('SA'), 'UmmAlQura');
  assert.equal(countryMethod('PK'), 'Karachi');
  assert.equal(countryMethod('US'), 'NorthAmerica');
  assert.equal(countryMethod('FR'), 'MuslimWorldLeague');
  assert.equal(countryMethod(undefined), 'MuslimWorldLeague');
});

test('Egyptian method puts Fajr earlier than the Muslim World League in Egypt, and adjustments shift a prayer', () => {
  const tanta = { lat: 30.7865, lng: 31.0004 };
  const day = new Date(2026, 10, 2, 12);
  setPrayerTune(NO_TUNE);
  const egypt = timesFor(tanta, day, 'Egyptian', 'shafi');
  const mwl = timesFor(tanta, day, 'MuslimWorldLeague', 'shafi');
  const minutes = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 60_000);
  assert.equal(minutes(egypt.fajr, mwl.fajr), 7, 'MWL Fajr is 7 minutes after the Egyptian one');
  const tuned = timesFor(tanta, day, 'Egyptian', 'shafi', { ...NO_TUNE, dhuhr: 2, fajr: -3 });
  assert.equal(minutes(egypt.dhuhr, tuned.dhuhr), 2);
  assert.equal(minutes(tuned.fajr, egypt.fajr), 3);
  assert.equal(tuned.asr.getTime(), egypt.asr.getTime(), 'untouched prayers stay');
  setPrayerTune({ ...NO_TUNE, isha: 5 });
  assert.equal(minutes(egypt.isha, timesFor(tanta, day, 'Egyptian', 'shafi').isha), 5, 'the saved adjustments apply everywhere by default');
  setPrayerTune(NO_TUNE);
  assert.deepEqual(normalizeTune({ fajr: 99, isha: -99, dhuhr: 2.4, bogus: 5 } as never), { ...NO_TUNE, fajr: 15, isha: -15, dhuhr: 2 });
  assert.deepEqual(normalizeTune(undefined), NO_TUNE);
  assert.ok(Math.abs(distanceKm({ lat: 30.0444, lng: 31.2357 }, { lat: 21.4225, lng: 39.8262 }) - 1287) < 5, 'Cairo to the Kaaba is about 1,287 km');
});

import { isAllahWord, splitAllah } from '../mobile/src/lib/allah.ts';

test('allah: finds the name of Allah with and without particles, not other words', () => {
  for (const w of ['ٱللَّهِ', 'ٱللَّهُ', 'ٱللَّهَ', 'لِلَّهِ', 'وَٱللَّهُ', 'بِٱللَّهِ', 'فَٱللَّهُ', 'تَٱللَّهِ', 'وَلِلَّهِ']) assert.equal(isAllahWord(w), true, w);
  for (const w of ['ٱللَّهُمَّ', 'إِلَٰهَ', 'ٱلرَّحْمَٰنِ', 'ٱلرَّحِيمِ', 'ٱلْحَمْدُ', 'رَبِّ']) assert.equal(isAllahWord(w), false, w);
});

test('allah: splitAllah keeps the rest of the text together', () => {
  const runs = splitAllah('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
  assert.deepEqual(runs.map(r => r.allah), [false, true, false]);
  assert.equal(runs.map(r => r.text).join(''), 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ');
  assert.equal(splitAllah('ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ').filter(r => r.allah).length, 1);
  assert.equal(splitAllah('رَبِّ').length, 1);
});

// ---------------------------------------------------------------- tasbih

import { DEFAULT_TASBIH, normalizeTasbih, reset as tasbihReset, select as tasbihSelect, setTarget as tasbihSetTarget, tap as tasbihTap, totalOf as tasbihTotal, undo as tasbihUndo } from '../mobile/src/lib/tasbih.ts';

test('tasbih: counts up and finishes a round at the target', () => {
  let s = tasbihSetTarget(DEFAULT_TASBIH, 'subhanallah', 3);
  let finished = false;
  for (let i = 0; i < 3; i++) { const r = tasbihTap(s, '2026-11-19'); s = r.state; finished = r.finishedRound; }
  assert.equal(finished, true);
  assert.deepEqual(s.items.subhanallah, { count: 0, laps: 1 });
  assert.equal(s.days['2026-11-19'], 3);
  assert.equal(tasbihTotal(s, 'subhanallah'), 3);
});

test('tasbih: no limit never finishes a round, undo and reset', () => {
  let s = tasbihSelect(DEFAULT_TASBIH, 'free');
  for (let i = 0; i < 150; i++) s = tasbihTap(s, 'd').state;
  assert.deepEqual(s.items.free, { count: 150, laps: 0 });
  s = tasbihUndo(s, 'd');
  assert.equal(s.items.free.count, 149);
  assert.equal(s.days.d, 149);
  assert.equal(tasbihReset(s).items.free.count, 0);
  assert.equal(tasbihUndo(tasbihReset(s), 'd').items.free.count, 0);
});

test('tasbih: lowering the target never leaves the count past it', () => {
  let s = DEFAULT_TASBIH;
  for (let i = 0; i < 20; i++) s = tasbihTap(s, 'd').state;
  s = tasbihSetTarget(s, 'subhanallah', 10);
  assert.equal(s.items.subhanallah.count, 0);
});

test('tasbih: normalize repairs bad saved data', () => {
  const s = normalizeTasbih({ active: 'nope', items: { a: { count: -4, laps: 'x' } }, days: { d: 3.7 }, vibrate: false });
  assert.equal(s.active, 'subhanallah');
  assert.deepEqual(s.items.a, { count: 0, laps: 0 });
  assert.equal(s.days.d, 3);
  assert.equal(s.vibrate, false);
  assert.deepEqual(normalizeTasbih(null), { ...DEFAULT_TASBIH });
});

// ---------------------------------------------------------------- names of Allah

import { NAMES, dayOfYear, nameOfDay, searchNames } from '../mobile/src/lib/names.ts';

test('names: there are 99, numbered in order, none missing a field', () => {
  assert.equal(NAMES.length, 99);
  NAMES.forEach((x, i) => { assert.equal(x.n, i + 1); assert.ok(x.ar && x.tr && x.en && x.meaning); });
  assert.equal(new Set(NAMES.map(x => x.ar)).size, 99);
});

test('names: the name of the day cycles through all 99', () => {
  assert.equal(dayOfYear('2026-01-01'), 1);
  assert.equal(dayOfYear('2026-12-31'), 365);
  assert.equal(nameOfDay('2026-01-01').n, 1);
  assert.equal(nameOfDay('2026-04-10').n, 100 % 99);
  assert.equal(nameOfDay('2026-04-09').n, 99);
});

test('names: search works in Arabic, transliteration and English', () => {
  assert.equal(searchNames('').length, 99);
  assert.equal(searchNames('الرَّحْمَٰن')[0].tr, 'Ar-Rahman');
  assert.equal(searchNames('ghaffar')[0].ar, 'الغفار');
  assert.equal(searchNames('al-razzaq').length, 0);
  assert.equal(searchNames('razzaq')[0].ar, 'الرزاق');
  assert.equal(searchNames('provider')[0].ar, 'الرزاق');
  assert.equal(searchNames('99')[0].ar, 'الصبور');
  assert.equal(searchNames('zzzzz').length, 0);
});

// ---------------------------------------------------------------- dua of the day

import { DUA_CHAPTERS, dayNumber, duaOfDay, duaPool } from '../mobile/src/lib/dua-of-day.ts';

test('dua of the day: the pool only holds short duas from the chosen chapters', () => {
  const pool = duaPool(HISN);
  assert.ok(pool.length >= 60, `pool has ${pool.length}`);
  for (const d of pool) {
    assert.ok(DUA_CHAPTERS.includes(d.chapter));
    assert.ok(d.ar.length >= 20 && d.ar.length <= 420);
    assert.ok(d.count >= 1);
  }
});

test('dua of the day: same date same dua, and it changes day to day', () => {
  const pool = duaPool(HISN);
  assert.equal(duaOfDay('2026-11-19', pool).ar, duaOfDay('2026-11-19', pool).ar);
  const week = new Set(Array.from({ length: 14 }, (_, i) => duaOfDay(`2026-11-${String(10 + i).padStart(2, '0')}`, pool).ar));
  assert.equal(week.size, 14);
  assert.equal(dayNumber('1970-01-02'), 1);
});

test('dua of the day: the text is the book text, untouched', () => {
  const pool = duaPool(HISN);
  const all = new Set(HISN.flatMap(c => c.items.map(i => i.ar.trim())));
  for (const d of pool) assert.ok(all.has(d.ar));
});

// ---------------------------------------------------------------- bookmark folders

import { EMPTY_FOLDERS, addFolder, assignTo, countIn, filterMarks, folderOf, normalizeFolders, removeFolder, renameFolder } from '../mobile/src/lib/folders.ts';

test('folders: add, no empty or duplicate names, trimmed', () => {
  let s = addFolder(EMPTY_FOLDERS, '  Favourites  ', 'a')!;
  assert.equal(s.folders[0].name, 'Favourites');
  assert.equal(addFolder(s, 'favourites', 'b'), null);
  assert.equal(addFolder(s, '   ', 'b'), null);
  s = addFolder(s, 'Hifz', 'b')!;
  assert.equal(s.folders.length, 2);
});

test('folders: file bookmarks, filter and count, delete returns them to unfiled', () => {
  const marks = [{ surah: 1, ayah: 1 }, { surah: 2, ayah: 255 }, { surah: 18, ayah: 10 }];
  let s = addFolder(EMPTY_FOLDERS, 'Dua', 'd')!;
  s = assignTo(s, '2:255', 'd');
  assert.equal(folderOf(s, '2:255'), 'd');
  assert.equal(countIn(s, marks, 'd'), 1);
  assert.equal(countIn(s, marks, 'none'), 2);
  assert.equal(filterMarks(s, marks, 'all').length, 3);
  assert.equal(assignTo(s, '1:1', 'nope').assign['1:1'], undefined);
  s = removeFolder(s, 'd');
  assert.equal(s.folders.length, 0);
  assert.equal(countIn(s, marks, 'none'), 3);
});

test('folders: rename keeps names unique; normalize repairs bad data', () => {
  let s = addFolder(addFolder(EMPTY_FOLDERS, 'A', 'a')!, 'B', 'b')!;
  assert.equal(renameFolder(s, 'a', 'b'), null);
  assert.equal(renameFolder(s, 'a', 'C')!.folders[0].name, 'C');
  const n = normalizeFolders({ folders: [{ id: 'x', name: ' Z ' }, { id: 'x', name: 'dup' }, { id: '', name: 'no' }, 5], assign: { '1:1': 'x', '2:2': 'gone', '3:3': 7 } });
  assert.deepEqual(n, { folders: [{ id: 'x', name: 'Z' }], assign: { '1:1': 'x' } });
  assert.deepEqual(normalizeFolders(null), EMPTY_FOLDERS);
});

// ---------------------------------------------------------------- tajweed lessons

import { GROUPS, LESSONS, lessonsOf, searchLessons } from '../mobile/src/lib/tajweed-lessons.ts';
import { TAJWEED_RULES } from '../mobile/src/lib/tajweed.ts';

test('tajweed lessons: every lesson is complete and sits in a real group', () => {
  assert.ok(LESSONS.length >= 15);
  assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length);
  for (const l of LESSONS) {
    assert.ok(GROUPS.some(g => g.id === l.group), l.id);
    for (const f of [l.ar, l.en, l.whenAr, l.whenEn, l.howAr, l.howEn, l.example.word]) assert.ok(f && f.trim(), l.id);
    assert.ok(l.example.surah >= 1 && l.example.surah <= 114 && l.example.ayah >= 1, l.id);
  }
  for (const g of GROUPS) assert.ok(lessonsOf(g.id).length > 0, g.id);
});

test('tajweed lessons: colours match the reader and every coloured rule has a lesson', () => {
  const known = new Set(TAJWEED_RULES.map(r => r.cls));
  for (const l of LESSONS) if (l.cls) assert.ok(known.has(l.cls), `${l.id} uses unknown class ${l.cls}`);
  // slnt (a silent letter) is shown by colour only; every other coloured rule is taught.
  const taught = new Set(LESSONS.map(l => l.cls));
  for (const r of TAJWEED_RULES) if (r.cls !== 'slnt') assert.ok(taught.has(r.cls), `no lesson for ${r.cls}`);
});

test('tajweed lessons: search by Arabic, English or letter', () => {
  assert.equal(searchLessons('').length, LESSONS.length);
  assert.ok(searchLessons('القلقله').some(l => l.id === 'qalqalah'));
  assert.ok(searchLessons('iqlab').some(l => l.id === 'iqlab'));
  assert.ok(searchLessons('ghunnah').length >= 3);
  assert.equal(searchLessons('zzzzzz').length, 0);
});

// ---------------------------------------------------------------- tajweed mushaf and German
import { GROUP_COLORS, GROUP_ORDER, RULE_GROUP, pageRows, parseWordMarkup } from '../mobile/src/lib/mushaf-tajweed.ts';
import { connectPieces } from '../mobile/src/lib/arabic-join.ts';
import { compareVersions, decideUpdate } from '../mobile/src/lib/app-version.ts';
import { bannerPath, framePaths, hexagonPath } from '../mobile/src/lib/mushaf-frame.ts';
import { DE_CONTENT, localized } from '../mobile/src/lib/content-de.ts';
import { FEATURES as APP_FEATURES, searchFeatures as searchAppFeatures } from '../mobile/src/lib/features.ts';

const joined = (markup: string) => parseWordMarkup(markup).map(p => p.text).join('');

test('tajweed mushaf: markup keeps every letter and moves a leading vowel mark to its own letter', () => {
  // Real words from the Quran.com API (1:7, 2:3, 32:3).
  const word = '<rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>ضّ<rule class=madda_necessary>َا</rule>ٓلّ<rule class=madda_permissible>ِي</rule>نَ';
  assert.equal(joined(word), word.replace(/<[^>]*>/g, ''));
  const pieces = parseWordMarkup('رَّح<rule class=madda_permissible>ِي</rule>مِ');
  assert.deepEqual(pieces, [{ text: 'رَّحِ', group: undefined }, { text: 'ي', group: 'maddPermissible' }, { text: 'مِ', group: undefined }]);
  assert.ok(!joined('<rule class=ham_wasl>ٱ</rule>فۡتَرَ&gt;ٮٰهُ').includes('&'));
});

test('tajweed mushaf: a class that is not a rule keeps the colour of the rule around it', () => {
  const pieces = parseWordMarkup('ذ<rule class=madda_normal><rule class=custom-alef-maksora>ٰ</rule></rule>لِكَ');
  assert.deepEqual(pieces.map(p => p.group), [undefined, 'maddNatural', undefined]);
});

test('tajweed mushaf: rows follow the printed lines and a surah heading comes before its first ayah', () => {
  const w = (position: number, line_number: number, char_type_name = 'word') => ({ position, line_number, char_type_name, text_uthmani_tajweed: 'قُلۡ' });
  const rows = pageRows({ verses: [{ verse_key: '111:5', words: [w(1, 1), w(2, 1, 'end')] }, { verse_key: '112:1', words: [w(1, 4), w(2, 5), w(3, 5, 'end')] }] });
  assert.deepEqual(rows.map(r => (r.kind === 'surah' ? `s${r.surah}` : `${r.line}:${r.words.length}`)), ['1:2', 's112', '4:1', '5:2']);
});

test('tajweed mushaf: every group has a colour and every rule of the detailed legend a group', () => {
  assert.deepEqual([...GROUP_ORDER].sort(), Object.keys(GROUP_COLORS).sort());
  for (const rule of TAJWEED_RULES) assert.ok(RULE_GROUP[rule.cls], rule.cls);
});

test('mushaf frame: paths are finite at phone and tablet sizes', () => {
  for (const [w, h, b] of [[304, 500, 18], [374, 900, 19.4], [804, 1500, 34]]) {
    const all = [...Object.values(framePaths(w, h, b)), bannerPath(w, 50), hexagonPath(26)];
    for (const d of all) assert.ok(d.length > 10 && !/NaN|Infinity/.test(d));
  }
});

test('german: features, names, tajweed rules and lessons are all translated, and searching in German works', () => {
  const english = [
    ...APP_FEATURES.flatMap(f => [f.en, f.hintEn]),
    ...NAMES.map(x => x.en),
    ...TAJWEED_RULES.map(r => r.en),
    ...GROUPS.map(g => g.en),
    ...LESSONS.flatMap(l => [l.en, l.whenEn, l.howEn]),
  ];
  assert.deepEqual(english.filter(x => !DE_CONTENT[x]), []);
  assert.equal(localized('de', 'x', 'not translated'), 'not translated');
  assert.equal(searchAppFeatures('schlaf', 8, en => DE_CONTENT[en] ?? '')[0]?.id, 'sleep-timer');
});

test('word meanings: every entry belongs to a real ayah and carries text; the source version is kept', () => {
  const book = JSON.parse(readFileSync(new URL('../mobile/src/lib/word-meanings.json', import.meta.url), 'utf8')) as { version: string; ayahs: Record<string, string> };
  assert.equal(book.version, '1.0.1');
  assert.equal(Object.keys(book.ayahs).length, 3654);
  for (const [key, text] of Object.entries(book.ayahs)) {
    assert.match(key, /^\d{1,3}:\d{1,3}$/);
    assert.ok(text.trim() && !/[<>]/.test(text), key);
  }
});

// ---------------------------------------------------------------- app update
const PLAY = 'https://play.google.com/store/apps/details?id=com.Anspire.Quran';
const APPLE = 'https://apps.apple.com/app/id1';

test('app update: versions are compared as numbers', () => {
  assert.ok(compareVersions('1.10.0', '1.9.0') > 0);
  assert.equal(compareVersions('1.0', '1.0.0'), 0);
  assert.ok(compareVersions('1.0.9', '1.1') < 0);
});

test('app update: below the minimum is required, below the latest is optional, and platforms are independent', () => {
  const file = { android: { min: '1.2.0', latest: '1.3.0', store: PLAY }, ios: { min: '1.0.0', latest: '1.0.0', store: APPLE } };
  assert.deepEqual(decideUpdate(file, 'android', '1.1.9'), { state: 'required', latest: '1.3.0', store: PLAY });
  assert.deepEqual(decideUpdate(file, 'android', '1.2.0'), { state: 'available', latest: '1.3.0', store: PLAY });
  assert.equal(decideUpdate(file, 'android', '1.3.0').state, 'none');
  assert.equal(decideUpdate(file, 'android', '2.0.0').state, 'none');
  assert.equal(decideUpdate(file, 'ios', '1.1.9').state, 'none');
  assert.equal(decideUpdate(file, 'web', '0.1.0').state, 'none');
});

test('app update: a broken file, an unknown version or a missing store link blocks nobody', () => {
  const entry = (e: unknown) => decideUpdate({ android: e }, 'android', '1.0.0').state;
  for (const file of [null, undefined, 'text', 5, [], {}]) assert.equal(decideUpdate(file, 'android', '1.0.0').state, 'none');
  for (const e of [null, 'x', { min: '2.0.0' }, { min: 2, store: PLAY }, { min: 'v2', store: PLAY }, { min: '', latest: '', store: PLAY }]) assert.equal(entry(e), 'none');
  for (const store of ['', 'http://play.google.com/x', 'https://example.com/', 'https://play.google.com.example.com/']) assert.equal(entry({ min: '2.0.0', store }), 'none');
  assert.equal(decideUpdate({ android: { min: '2.0.0', store: PLAY } }, 'android', null).state, 'none');
});

test('app update: the file on the website is valid, and never demands a version newer than the latest one', () => {
  const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const file = read('../public/app-version.json') as Record<string, { min: string; latest: string; store: string }>;
  const app = read('../mobile/app.json') as { expo: { version: string } };
  for (const platform of ['android', 'ios']) {
    const { min, latest, store } = file[platform];
    for (const v of [min, latest]) assert.match(v, /^\d+\.\d+\.\d+$/);
    assert.ok(compareVersions(min, latest) <= 0, `${platform}: min is newer than latest`);
    assert.ok(compareVersions(latest, app.expo.version) <= 0, `${platform}: latest is newer than the app itself`);
    if (store) assert.equal(decideUpdate({ [platform]: { min: '9.0.0', latest: '9.0.0', store } }, platform, '1.0.0').state, 'required');
  }
  assert.ok(file.android.store.endsWith('id=com.Anspire.Quran'));
  assert.ok(file.ios.store.endsWith('/id6850169012'));
  // The check compares against the native version, so the native projects must carry the same version as app.json.
  const text = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  assert.equal(text('../mobile/android/app/build.gradle').match(/versionName "([^"]+)"/)?.[1], app.expo.version);
  assert.equal(text('../mobile/ios/Quran/Info.plist').match(/CFBundleShortVersionString<\/key>\s*<string>([^<]+)/)?.[1], app.expo.version);
});

// ---------------------------------------------------------------- connected letters on Android
test('arabic join: a joiner is added only where two connecting letters are cut, and the text is unchanged', () => {
  const Z = '\u200d';
  const cut = (pieces: [string, string?][]) => connectPieces(pieces.map(([text, color]) => ({ text, color }))).map(p => [p.text, p.color]);
  assert.deepEqual(cut([['يُ'], ['نفِ', 'g'], ['قُ'], ['و', 'm'], ['نَ']]), [['يُ' + Z, undefined], [Z + 'نفِ' + Z, 'g'], [Z + 'قُ' + Z, undefined], [Z + 'و', 'm'], ['نَ', undefined]]);
  assert.deepEqual(cut([['هُ'], ['دًى', 'i']]), [['هُ' + Z, undefined], [Z + 'دًى', 'i']]);
  assert.deepEqual(cut([['إِحۡدَ'], ['ٮٰ', 'm'], ['هُ']]), [['إِحۡدَ', undefined], ['ٮٰ' + Z, 'm'], [Z + 'هُ', undefined]]);
  // Lam-alef is one shape and gets one colour.
  assert.deepEqual(cut([['بِلَ'], ['آ', 'm']]), [['بِ' + Z, undefined], [Z + 'لَآ', 'm']]);
  // A coloured small alef stays coloured after a letter that does not connect, and joins its letter otherwise.
  assert.deepEqual(cut([['ذَ'], ['ٰ', 'm'], ['لِكَ']]), [['ذَ', undefined], ['ٰ', 'm'], ['لِكَ', undefined]]);
  assert.deepEqual(cut([['مَ'], ['ٰ', 'm'], ['لِكِ']]), [['مَٰلِكِ', undefined]]);
  const word = '<rule class=ham_wasl>ٱ</rule><rule class=laam_shamsiyah>ل</rule>ضّ<rule class=madda_necessary>َا</rule>ٓلّ<rule class=madda_permissible>ِي</rule>نَ';
  const pieces = parseWordMarkup(word).map(p => ({ text: p.text, color: p.group }));
  assert.equal(connectPieces(pieces).map(p => p.text).join('').replaceAll(Z, ''), joined(word));
});

test('parseTajweed writes the dagger alef as the standard Uthmani text does', () => {
  // 2:2 as Quran.com sends it.
  const [word] = parseTajweed('ذ<tajweed class=madda_normal>\u064e\u0672</tajweed>لِكَ');
  assert.equal(wordText(word), 'ذَٰلِكَ');
});
