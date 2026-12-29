import { memo, useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useUniwind } from 'uniwind';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ALLAH_COLOR, isAllahWord } from '@/lib/allah';
import type { TKey } from '@/lib/i18n';
import { bannerPath, framePaths, hexagonPath } from '@/lib/mushaf-frame';
import { NUMBER_COLORS } from '@/lib/mushaf-prefs';
import { GROUP_COLORS, GROUP_ORDER, pageRows, pageUrl, pieceText, type ApiPage, type PageRow, type PageWord, type TajweedGroup } from '@/lib/mushaf-tajweed';
import { connectPieces } from '@/lib/arabic-join';
import { cachedJson } from '@/lib/offline';
import { useSettings } from '@/context/settings';
import { useSurahs } from '@/context/surahs';

const pages = new Map<number, Promise<PageRow[]>>();
const loadRows = (page: number) => {
  let hit = pages.get(page);
  if (!hit) {
    hit = cachedJson<ApiPage>(pageUrl(page)).then(pageRows);
    hit.catch(() => pages.delete(page));
    pages.set(page, hit);
  }
  return hit;
};

/** Lines are first laid out, unseen, at this size to learn how wide the font draws them. */
const PROBE = 20;
/** Width of the widest line of a page per pixel of text size, by font and page. */
const widest = new Map<string, number>();
/** Lines on a page never get larger than this (the first two pages have short lines). */
const MAX_SIZE = 38;
/** Row height per pixel of text size, and the taller box each word is drawn in so high and low marks are never cut. */
const rowPitch = (wide: boolean) => (wide ? 2.2 : 2.05);
const WORD_BOX = 3.5;
/** Space beside each word, and the wider part of it that only keeps Android from cutting letters at the edge of the box. */
const WORD_GAP = 0.09;
const WORD_EDGE = 0.45;
/**
 * A line at least this full is stretched to both margins, like in print; a shorter one is centred. The last line of a
 * surah and the lines of the two opening pages are only stretched when they are nearly full anyway.
 */
const STRETCH_FROM = 0.55;
const STRETCH_LOOSE = 0.85;
/** The page's last line may or may not end a surah. */
const STRETCH_LAST = 0.75;

const PAPER = {
  light: { page: '#fffdf5', band: '#134e5a', edge: '#0d3a43', vine: '#d8b25a', leaf: '#6fb58c', flower: '#f0a3ae', bud: '#9cc9e6', centre: '#fff3cf', star: '#a63446', rule: '#a63446', gold: '#c79a35', ink: '#1c2a24', banner: '#1c6b57', bannerText: '#fff8e4', marker: '#fbf0cf' },
  dark: { page: '#101a16', band: '#0d2f37', edge: '#081f25', vine: '#a98a45', leaf: '#4c8567', flower: '#b8707b', bud: '#6794ae', centre: '#e6d6a5', star: '#7f2b38', rule: '#b3485a', gold: '#b08f45', ink: '#eaf1ec', banner: '#164a3d', bannerText: '#f5e9c4', marker: '#24301f' },
};
type Paper = (typeof PAPER)['light'];

/** Android needs help to keep the letters of a word connected where the colour changes. */
const coloured = (w: PageWord) => {
  const pieces = w.pieces.map(p => ({ text: p.text, color: p.group }));
  return Platform.OS === 'android' ? connectPieces(pieces) : pieces;
};

const arabicNumber = (n: number) => n.toLocaleString('ar-EG', { useGrouping: false });

const LEGEND: Record<TajweedGroup, TKey> = {
  maddNecessary: 'mushafLegendMaddNecessary',
  maddObligatory: 'mushafLegendMaddObligatory',
  maddPermissible: 'mushafLegendMaddPermissible',
  maddNatural: 'mushafLegendMaddNatural',
  ghunnah: 'mushafLegendGhunnah',
  idgham: 'mushafLegendIdgham',
  qalqalah: 'mushafLegendQalqalah',
  silent: 'mushafLegendSilent',
};

const Frame = memo(function Frame({ width, height, band, paper }: { width: number; height: number; band: number; paper: Paper }) {
  const d = useMemo(() => framePaths(width, height, band), [width, height, band]);
  const box = (inset: number) => ({ x: inset, y: inset, width: width - 2 * inset, height: height - 2 * inset });
  return (
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
      <Rect {...box(0)} rx={5} fill={paper.edge} />
      <Rect {...box(1.5)} rx={4} fill={paper.band} />
      <Path d={d.vine} stroke={paper.vine} strokeWidth={1.1} fill="none" />
      <Path d={d.leaves} fill={paper.leaf} />
      <Path d={d.stars} fill={paper.star} stroke={paper.vine} strokeWidth={0.8} />
      <Path d={d.flowers} fill={paper.flower} />
      <Path d={d.buds} fill={paper.bud} />
      <Path d={d.centres} fill={paper.centre} />
      <Rect {...box(band)} fill={paper.page} stroke={paper.gold} strokeWidth={1.6} />
      <Rect {...box(band + 3.5)} fill="none" stroke={paper.rule} strokeWidth={1.4} />
    </Svg>
  );
});

function Medallion({ label, value, paper, size }: { label: string; value: number; paper: Paper; size: number }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Rect x={1} y={1} width={size - 2} height={size - 2} rx={size / 2} fill={paper.page} stroke={paper.gold} strokeWidth={1.6} />
        <Rect x={3.5} y={3.5} width={size - 7} height={size - 7} rx={size / 2} fill="none" stroke={paper.rule} strokeWidth={0.7} />
      </Svg>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontSize: size * 0.19, lineHeight: size * 0.26, color: paper.ink }}>{label}</Text>
      <Text allowFontScaling={false} className="font-semibold" style={{ fontSize: size * 0.29, lineHeight: size * 0.36, color: paper.ink }}>{arabicNumber(value)}</Text>
    </View>
  );
}

/** The surah's name between its number and its ayah count, and the bismillah under it. */
function SurahBanner({ number, width, paper, size }: { number: number; width: number; paper: Paper; size: number }) {
  const { t } = useSettings();
  const { byNumber } = useSurahs();
  const s = byNumber(number);
  const height = Math.max(50, Math.min(84, width * 0.115));
  return (
    <View style={{ alignItems: 'center', paddingTop: 4 }}>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={s ? `${s.name}, ${number}, ${s.numberOfAyahs} ${t('ayahs')}` : String(number)}
        style={{ width, height, flexDirection: 'row-reverse', direction: 'ltr', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: height * 0.32 }}
      >
        <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Path d={bannerPath(width, height, 1)} fill={paper.banner} stroke={paper.gold} strokeWidth={1.8} />
          <Path d={bannerPath(width, height, 4.5)} fill="none" stroke={paper.vine} strokeWidth={0.8} />
        </Svg>
        <Medallion label={t('mushafSurahOrder')} value={number} paper={paper} size={height * 0.84} />
        <Text allowFontScaling={false} numberOfLines={1} className="font-quran" style={{ flex: 1, textAlign: 'center', fontSize: height * 0.42, lineHeight: height * 1.4, marginVertical: -height * 0.22, color: paper.bannerText, writingDirection: 'rtl' }}>{s?.name ?? ''}</Text>
        <Medallion label={t('ayahs')} value={s?.numberOfAyahs ?? 0} paper={paper} size={height * 0.84} />
      </View>
      {number !== 1 && number !== 9 ? (
        <Text allowFontScaling={false} className="font-quran" accessibilityLabel={t('bismillah')} style={{ fontSize: size, lineHeight: size * 3.2, marginVertical: -size * 0.5, paddingHorizontal: size * WORD_EDGE, color: paper.ink, writingDirection: 'rtl' }}>
          بِسْمِ <Text className="font-quran" style={{ color: ALLAH_COLOR[paper === PAPER.dark ? 'dark' : 'light'] }}>ٱللَّهِ</Text> ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </Text>
      ) : null}
    </View>
  );
}

interface PageProps {
  page: number;
  width: number;
  background: (surah: number, ayah: number) => { backgroundColor: string } | undefined;
  hidden: (surah: number, ayah: number) => boolean;
  hasNote: (surah: number, ayah: number) => boolean;
  onPick: (surah: number, ayah: number) => void;
  onExplain: (surah: number, ayah: number) => void;
}

/**
 * A page of the tajweed mushaf: our own ornamental frame around the lines of the printed Madani page (Hafs), with every
 * tajweed rule in its colour and the meaning of the colours underneath.
 */
export function TajweedPage({ page, width, background, hidden, hasNote, onPick, onExplain }: PageProps) {
  const { mushaf, t } = useSettings();
  const { theme } = useUniwind();
  const mode = theme === 'dark' ? 'dark' : 'light';
  const paper = PAPER[mode];
  const [rows, setRows] = useState<PageRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const fontKey = `${mushaf.wide ? 'wide' : 'quran'}:${page}`;
  const [, measured] = useState('');
  const [height, setHeight] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    loadRows(page).then(r => !cancelled && setRows(r)).catch(() => !cancelled && setFailed(true));
    return () => { cancelled = true; };
  }, [page, attempt]);

  if (failed) {
    return (
      <View className="items-center gap-4 rounded-2xl border border-dashed border-border p-8">
        <Text className="text-center text-muted-foreground">{t('error')}</Text>
        <Button onPress={() => setAttempt(a => a + 1)}><Text>{t('retry')}</Text></Button>
      </View>
    );
  }
  if (!rows) {
    return (
      <View className="gap-3" accessibilityLabel={t('mushafLoading')}>
        {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-xl" />)}
      </View>
    );
  }

  const band = Math.max(18, Math.min(34, width * 0.052));
  const inner = width - 2 * (band + 9);
  const ratio = widest.get(fontKey);
  const size = ratio ? Math.min(MAX_SIZE, inner / ratio) : PROBE;
  const lineHeight = size * rowPitch(mushaf.wide);

  const drawWord = (w: PageWord, i: number, px: number) => {
    const concealed = hidden(w.surah, w.ayah);
    const bg = background(w.surah, w.ayah);
    if (w.end) {
      const box = px * 1.45;
      const color = NUMBER_COLORS[mushaf.numberColor][mode];
      return (
        <View key={i} style={{ width: box, height: px * 2.05, flexShrink: 0, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: px * (mushaf.wide ? 0.06 : 0.22) }] }}>
          <Svg width={box} height={box} style={{ position: 'absolute', top: (px * 2.05 - box) / 2 }}>
            <Path d={hexagonPath(box, 0.8)} fill={bg ? bg.backgroundColor : paper.marker} stroke={color} strokeWidth={1.2} />
            <Path d={hexagonPath(box, box * 0.13)} fill="none" stroke={hasNote(w.surah, w.ayah) ? paper.rule : color} strokeWidth={hasNote(w.surah, w.ayah) ? 1.4 : 0.5} />
          </Svg>
          <Text
            allowFontScaling={false}
            className="font-semibold"
            accessibilityRole="button"
            accessibilityLabel={`${t('ayah')} ${w.ayah}`}
            onPress={() => onPick(w.surah, w.ayah)}
            onLongPress={() => onExplain(w.surah, w.ayah)}
            style={{ width: box, textAlign: 'center', fontSize: px * (w.ayah > 99 ? 0.5 : 0.62), lineHeight: box, color }}
          >
            {arabicNumber(w.ayah)}
          </Text>
        </View>
      );
    }
    const allah = isAllahWord(pieceText(w));
    return (
      // The background is on the word's own space: the text box is larger and overlaps its neighbours.
      <View key={i} style={{ flexShrink: 0, ...(concealed ? { borderBottomWidth: 1.5, borderBottomColor: paper.gold } : null), ...bg }}>
      <Text
        allowFontScaling={false}
        className="font-quran"
        onPress={() => onPick(w.surah, w.ayah)}
        onLongPress={() => onExplain(w.surah, w.ayah)}
        aria-hidden={concealed || undefined}
        style={{
          fontSize: px,
          lineHeight: px * WORD_BOX,
          marginVertical: (px * (rowPitch(mushaf.wide) - WORD_BOX)) / 2,
          paddingHorizontal: px * WORD_EDGE,
          marginHorizontal: px * (WORD_GAP - WORD_EDGE),
          writingDirection: 'rtl',
          color: concealed ? 'transparent' : allah ? ALLAH_COLOR[mode] : paper.ink,
        }}
      >
        {concealed || allah
          ? pieceText(w)
          : coloured(w).map((p, j) => (p.color ? <Text key={j} className="font-quran" style={{ color: GROUP_COLORS[p.color][mode] }}>{p.text}</Text> : p.text))}
      </Text>
      </View>
    );
  };

  const lines = rows.filter(r => r.kind === 'line');
  if (!ratio) {
    // Unseen first pass: every line at its natural width.
    const found = new Map<number, number>();
    return (
      <View key={fontKey} style={{ height: 420, overflow: 'hidden' }}>
        <View className="gap-3">{Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-xl" />)}</View>
        <View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: 4000, opacity: 0 }}>
          {lines.map((row, i) => (
            <View
              key={i}
              style={{ flexDirection: 'row-reverse', direction: 'ltr', alignSelf: 'flex-start' }}
              onLayout={e => {
                found.set(i, e.nativeEvent.layout.width);
                if (found.size === lines.length) {
                  widest.set(fontKey, Math.max(...found.values()) / PROBE);
                  measured(fontKey);
                }
              }}
            >
              {row.words.map((w, j) => drawWord(w, j, PROBE))}
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View>
      <View onLayout={e => setHeight(Math.round(e.nativeEvent.layout.height))} style={{ width, paddingHorizontal: band + 9, paddingTop: band + 9, paddingBottom: band + 8 }}>
        {height > 0 ? <Frame width={width} height={height} band={band} paper={paper} /> : null}
        {rows.map((row, i) =>
          row.kind === 'surah' ? (
            <SurahBanner key={i} number={row.surah} width={inner} paper={paper} size={Math.min(size * 1.05, MAX_SIZE)} />
          ) : (
            <Line key={i} width={inner} minHeight={lineHeight} from={page <= 2 || rows[i + 1]?.kind === 'surah' ? STRETCH_LOOSE : i === rows.length - 1 ? STRETCH_LAST : STRETCH_FROM}>
              {row.words.map((w, j) => drawWord(w, j, size))}
            </Line>
          ),
        )}
        {/* The page number sits in the lower band, like in print. */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: band, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
          <Text allowFontScaling={false} className="font-semibold" style={{ minWidth: 44, borderRadius: 99, borderWidth: 1, borderColor: paper.gold, backgroundColor: paper.page, textAlign: 'center', fontSize: 11, lineHeight: 15, color: paper.ink, overflow: 'hidden' }}>{arabicNumber(page)}</Text>
        </View>
      </View>

      <View accessibilityRole="summary" className="mt-3 gap-2 rounded-2xl border border-border bg-card p-3">
        <Text className="text-xs font-medium text-muted-foreground">{t('mushafLegend')}</Text>
        <View className="flex-row flex-wrap gap-x-4 gap-y-2">
          {GROUP_ORDER.map(g => (
            <View key={g} className="flex-row items-center gap-1.5">
              <View className="size-3 rounded-full" style={{ backgroundColor: GROUP_COLORS[g][mode] }} />
              <Text className="text-xs">{t(LEGEND[g])}</Text>
            </View>
          ))}
          <View className="flex-row items-center gap-1.5">
            <View className="size-3 rounded-full" style={{ backgroundColor: ALLAH_COLOR[mode] }} />
            <Text className="text-xs">{t('mushafLegendAllah')}</Text>
          </View>
        </View>
      </View>

      <PageMeanings rows={rows} hidden={hidden} />
    </View>
  );
}

interface Meanings { version: string; ayahs: Record<string, string> }
/** Read on first use only, so the app does not load the book at start-up. */
const meanings = (): Meanings => require('@/lib/word-meanings.json');

/**
 * Meanings of the page's less common words, from "As-Siraj fi Bayan Gharib al-Quran". Its terms of use: the text is shown
 * exactly as published, with its source and version. Ayahs hidden for memorizing are left out, so nothing is given away.
 */
function PageMeanings({ rows, hidden }: { rows: PageRow[]; hidden: PageProps['hidden'] }) {
  const { t } = useSettings();
  const { byNumber } = useSurahs();
  const book = meanings();
  const ends = rows.flatMap(r => (r.kind === 'line' ? r.words.filter(w => w.end) : []));
  const list = ends.filter(w => book.ayahs[`${w.surah}:${w.ayah}`] && !hidden(w.surah, w.ayah));
  if (!list.length) return null;
  // Ayah numbers repeat when a page holds several surahs, so each group then gets its surah's name.
  const several = new Set(ends.map(w => w.surah)).size > 1;
  return (
    <View className="mt-3 gap-3 rounded-2xl border border-border bg-card p-4">
      <Text className="text-xs font-medium text-muted-foreground">{t('mushafMeanings')}</Text>
      {list.map((w, k) => (
        <View key={`${w.surah}:${w.ayah}`}>
        {several && list[k - 1]?.surah !== w.surah ? <Text className="font-quran text-lg text-gold-foreground" style={{ lineHeight: 40, textAlign: 'right', writingDirection: 'rtl' }}>{byNumber(w.surah)?.name ?? ''}</Text> : null}
        <View style={{ flexDirection: 'row-reverse', direction: 'ltr', gap: 10 }}>
          <Text className="text-xs font-semibold text-gold-foreground" style={{ minWidth: 24, lineHeight: 28, textAlign: 'center' }}>{arabicNumber(w.ayah)}</Text>
          <View style={{ flex: 1 }}>
            {book.ayahs[`${w.surah}:${w.ayah}`].split('\n').map((line, i) => {
              const colon = line.indexOf(':') + 1;
              return (
                <Text key={i} className="font-arabic text-[15px]" style={{ lineHeight: 28, textAlign: 'right', writingDirection: 'rtl' }}>
                  <Text className="font-arabic-semibold text-primary">{line.slice(0, colon)}</Text>{line.slice(colon)}
                </Text>
              );
            })}
          </View>
        </View>
        </View>
      ))}
      <Text className="border-t border-border pt-2 text-[11px] text-muted-foreground">{t('mushafMeaningsSource', { v: book.version })}</Text>
    </View>
  );
}

/** One printed line: stretched to both margins when it nearly fills the row, centred otherwise. */
function Line({ width, minHeight, from, children }: { width: number; minHeight: number; from: number; children: React.ReactNode }) {
  const [natural, setNatural] = useState(0);
  const stretch = natural >= width * from;
  return (
    <View style={{ width, minHeight, alignItems: 'center', direction: 'ltr' }}>
      <View
        onLayout={e => { if (!natural) setNatural(e.nativeEvent.layout.width); }}
        style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', ...(stretch ? { width } : null), ...(Platform.OS === 'web' ? { whiteSpace: 'nowrap' as never } : null) }}
      >
        {children}
      </View>
    </View>
  );
}
