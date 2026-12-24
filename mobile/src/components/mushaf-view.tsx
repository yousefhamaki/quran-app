import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, View, type GestureResponderEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useUniwind } from 'uniwind';
import { Brain, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react-native';
import { JumpSheet } from '@/components/sheets/jump-sheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { AllahText } from '@/components/allah-text';
import { TajweedPage } from '@/components/tajweed-page';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { indexOf, locate } from '@/lib/habit';
import { pageOfIndex, pageRange, TOTAL_PAGES } from '@/lib/mushaf';
import { NUMBER_COLORS } from '@/lib/mushaf-prefs';
import { fetchSurah, normalize, type Ayah } from '@/lib/quran';
import { HIGHLIGHT_COLORS, type HighlightColor } from '@/lib/study';
import { useContentWidth } from '@/lib/layout';
import { useLibrary } from '@/context/library';
import { useUI } from '@/context/ui';
import { usePlayer } from '@/context/player';
import { useSettings } from '@/context/settings';
import { useSurahs } from '@/context/surahs';

// Surah texts are fetched once per session; a page rarely needs more than two or three of them.
const texts = new Map<number, Promise<Ayah[]>>();
const surahText = (n: number) => {
  let hit = texts.get(n);
  if (!hit) {
    hit = fetchSurah(n).catch(error => { texts.delete(n); throw error; });
    texts.set(n, hit);
  }
  return hit;
};

interface PageAyah {
  surah: number;
  number: number;
  text: string;
}

interface Segment {
  surah: number;
  /** True when the surah begins on this page (header + bismillah are shown). */
  begins: boolean;
  ayahs: PageAyah[];
}

const HL_RGBA: Record<HighlightColor, string> = { yellow: 'rgba(250,204,21,0.38)', green: 'rgba(52,211,153,0.32)', blue: 'rgba(56,189,248,0.32)', pink: 'rgba(244,114,182,0.32)' };
void HIGHLIGHT_COLORS;

const pageCache = new Map<number, Promise<Segment[]>>();

/** The ayahs of one mushaf page, grouped by surah. The bismillah the API puts in front of ayah 1 is shown as a line of its own. */
function loadPage(page: number): Promise<Segment[]> {
  const hit = pageCache.get(page);
  if (hit) return hit;
  const job = (async () => {
    const [from, to] = pageRange(page);
    const segments: Segment[] = [];
    for (let i = from; i < to; i++) {
      const { surah, ayah } = locate(i);
      if (segments[segments.length - 1]?.surah !== surah) segments.push({ surah, begins: ayah === 1, ayahs: [] });
    }
    const loaded = new Map<number, Ayah[]>();
    await Promise.all(segments.map(async s => { loaded.set(s.surah, await surahText(s.surah)); }));
    for (let i = from; i < to; i++) {
      const { surah, ayah } = locate(i);
      const a = loaded.get(surah)?.find(x => x.number === ayah);
      if (!a) continue;
      const hasBasmala = ayah === 1 && surah !== 1 && surah !== 9 && normalize(a.ar).startsWith('بسم الله الرحمن الرحيم');
      segments.find(s => s.surah === surah)!.ayahs.push({ surah, number: ayah, text: hasBasmala ? a.ar.replace(/^(\S+\s+){4}/, '') : a.ar });
    }
    return segments;
  })();
  job.catch(() => pageCache.delete(page));
  pageCache.set(page, job);
  return job;
}

/** Ornamental or plain surah heading, with the bismillah under it. */
function SurahHeader({ number }: { number: number }) {
  const { mushaf, isRTL, t } = useSettings();
  const { byNumber } = useSurahs();
  const s = byNumber(number);
  const name = s ? (isRTL ? s.name : s.englishName) : `#${number}`;
  return (
    <View className="my-4 items-center">
      {mushaf.surahName === 'ornate' ? (
        <View className="min-w-[70%] items-center rounded-2xl border-2 border-gold/60 bg-secondary px-6 py-2">
          <View pointerEvents="none" className="absolute inset-1 rounded-xl border border-gold/40" />
          <Text className="font-quran text-3xl text-gold-foreground" style={{ lineHeight: 76, paddingVertical: 8 }}>{name}</Text>
        </View>
      ) : (
        <Text className="font-quran text-3xl text-gold-foreground" style={{ lineHeight: 76, paddingVertical: 8 }}>{name}</Text>
      )}
      {number !== 1 && number !== 9 ? (
        <Text className="font-quran py-2 text-2xl" accessibilityLabel={t('bismillah')} style={{ lineHeight: 52, paddingVertical: 4 }}><AllahText text="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" /></Text>
      ) : null}
    </View>
  );
}

/**
 * Memorize mode: stands in for an ayah's text. The text itself is never drawn while hidden (nothing can leak through);
 * every word becomes a stretched line of the same rough length, so you still sense how long the ayah is.
 */
const mask = (text: string) => text.split(/\s+/).filter(Boolean).map(w => 'ـ'.repeat(Math.max(2, Math.round(w.length * 0.9)))).join(' ');
const ayahKey = (s: number, n: number) => `${s}:${n}`;

interface PageProps {
  page: number;
  width: number;
  /** Height of the list, so a page longer than it scrolls inside itself (0 until it is measured). */
  height: number;
  memorize: boolean;
  /** Ayahs the user has chosen to peek at ("surah:ayah"). */
  revealed: Set<string>;
  onReveal: (key: string) => void;
  /** A deliberate drag past the end (1) or the start (-1) of the page turns to the next / previous page. */
  onTurn: (dir: 1 | -1) => void;
}

/** One mushaf page: ayahs run on like in the printed mushaf (Mushaf 1) or one ayah per block (Mushaf 2). */
const MushafPage = memo(function MushafPage({ page, width, height, memorize, revealed, onReveal, onTurn }: PageProps) {
  // Where the page is scrolled, and the edge it was resting on when a finger came down.
  const metrics = useRef({ y: 0, view: 0, content: 0 });
  const gesture = useRef<{ x: number; y: number; lastY: number; top: boolean; bottom: boolean } | null>(null);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    metrics.current = { y: contentOffset.y, view: layoutMeasurement.height, content: contentSize.height };
  };
  const touchStart = (e: GestureResponderEvent) => {
    dragged.current = false;
    const { y, view, content } = metrics.current;
    gesture.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, lastY: e.nativeEvent.pageY, top: y <= 12, bottom: view > 0 && y + view >= content - 12 };
  };
  // A drag must never count as a tap on the ayah under the finger.
  const dragged = useRef(false);
  const touchMove = (e: GestureResponderEvent) => {
    const g = gesture.current;
    if (!g) return;
    g.lastY = e.nativeEvent.pageY;
    if (Math.abs(g.y - g.lastY) > 12 || Math.abs(g.x - e.nativeEvent.pageX) > 12) dragged.current = true;
  };
  const touchEnd = (e: GestureResponderEvent) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    const dy = g.y - e.nativeEvent.pageY;
    const dx = Math.abs(g.x - e.nativeEvent.pageX);
    if (Math.abs(dy) < 70 || dx > Math.abs(dy) * 0.6) return;
    if (dy > 0 && g.bottom) turn(1);
    else if (dy < 0 && g.top) turn(-1);
  };
  // A page that scrolls a little (or a drag the scroll view took over) ends here instead of in the touch handlers.
  const last = useRef(0);
  const turn = (dir: 1 | -1) => {
    if (Date.now() - last.current < 700) return;
    last.current = Date.now();
    onTurn(dir);
  };
  const dragStart = useRef<{ top: boolean; bottom: boolean; y: number } | null>(null);
  const dragBegin = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    dragStart.current = { y: contentOffset.y, top: contentOffset.y <= 12, bottom: contentOffset.y + layoutMeasurement.height >= contentSize.height - 12 };
  };
  const dragEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const s0 = dragStart.current;
    dragStart.current = null;
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const atTop = contentOffset.y <= 12;
    const atBottom = contentOffset.y + layoutMeasurement.height >= contentSize.height - 12;
    if (!s0) return;
    // A page that only just overflows is at both edges: the way the offset moved says which way the finger went.
    if (atTop && atBottom) {
      const moved = contentOffset.y - s0.y;
      if (moved > 1) turn(1);
      else if (moved < -1) turn(-1);
      else if (gesture.current) {
        const f = gesture.current.y - gesture.current.lastY;
        if (f > 8) turn(1);
        else if (f < -8) turn(-1);
      }
      return;
    }
    if (s0.bottom && atBottom) turn(1);
    else if (s0.top && atTop) turn(-1);
    else if (s0.top && s0.bottom && atBottom) turn(1);
  };
  const { settings, mushaf, t } = useSettings();
  const { theme } = useUniwind();
  const { playing } = usePlayer();
  const { markRead, annotationOf } = useLibrary();
  const { setOptions, setTafsir } = useUI();
  const bgOf = (s: number, n: number, playingNow: boolean) => {
    if (playingNow) return { backgroundColor: highlight };
    const c = annotationOf(s, n)?.color;
    return c ? { backgroundColor: HL_RGBA[c] } : undefined;
  };
  const [segments, setSegments] = useState<Segment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const highlight = theme === 'dark' ? 'rgba(79,197,150,0.22)' : 'rgba(11,93,75,0.14)';
  const numberColor = NUMBER_COLORS[mushaf.numberColor][theme === 'dark' ? 'dark' : 'light'];
  const size = settings.fontSize;

  const ornate = mushaf.view === 'tajweed';

  useEffect(() => {
    if (ornate) return; // that page loads its own words
    let cancelled = false;
    setFailed(false);
    loadPage(page).then(list => !cancelled && setSegments(list)).catch(() => !cancelled && setFailed(true));
    return () => { cancelled = true; };
  }, [page, attempt, ornate]);

  // Tap an ayah for its options (play, bookmark, reciter); long-press for its tafsir.
  // While memorizing, the first tap on a hidden ayah shows it; a tap on a shown ayah opens its options.
  const hiddenOf = (s: number, n: number) => memorize && !revealed.has(ayahKey(s, n));
  const pick = (s: number, n: number) => {
    if (dragged.current) return;
    if (hiddenOf(s, n)) { onReveal(ayahKey(s, n)); return; }
    markRead(s, n);
    setOptions({ surah: s, ayah: n });
  };
  const explain = (s: number, n: number) => { if (!dragged.current) setTafsir({ surah: s, ayah: n }); };
  const lineHeight = size * (mushaf.wide ? 2.25 : 2.1);
  const textStyle = { fontSize: size, lineHeight, paddingBottom: size * 0.3, textAlign: mushaf.align === 'center' ? ('center' as const) : ('right' as const), writingDirection: 'rtl' as const };
  const num = (n: number) => `﴿${n.toLocaleString('ar-EG')}﴾`;

  return (
    <View style={height > 0 ? { width, height } : { width, flex: 1 }}>
      <ScrollView
        contentContainerClassName={cn('pb-56 pt-2', ornate ? 'px-2' : 'px-3')}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onLayout={e => { metrics.current.view = e.nativeEvent.layout.height; }}
        onContentSizeChange={(_, h) => { metrics.current.content = h; }}
        onTouchStart={touchStart}
        onTouchMove={touchMove}
        onTouchEnd={touchEnd}
        onScrollBeginDrag={dragBegin}
        onScrollEndDrag={dragEnd}
      >
        {ornate ? (
          <TajweedPage
            page={page}
            width={width - 16}
            background={(s, n) => bgOf(s, n, playing?.surah === s && playing.ayah === n)}
            hidden={hiddenOf}
            hasNote={(s, n) => Boolean(annotationOf(s, n)?.note)}
            onPick={pick}
            onExplain={explain}
          />
        ) : failed ? (
          <View className="items-center gap-4 rounded-2xl border border-dashed border-border p-8">
            <Text className="text-center text-muted-foreground">{t('error')}</Text>
            <Button onPress={() => setAttempt(a => a + 1)}><Text>{t('retry')}</Text></Button>
          </View>
        ) : !segments ? (
          <View className="gap-3" accessibilityLabel={t('mushafLoading')}>
            {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-xl" />)}
          </View>
        ) : (
          segments.map(seg => (
            <View key={seg.surah}>
              {seg.begins ? <SurahHeader number={seg.surah} /> : null}
              {mushaf.view === 'mushaf2' ? (
                <View className="gap-4">
                  {seg.ayahs.map(a => {
                    const isPlaying = playing?.surah === a.surah && playing.ayah === a.number;
                    return (
                      <Pressable
                        key={a.number}
                        onPress={() => pick(a.surah, a.number)}
                        onLongPress={() => explain(a.surah, a.number)}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('ayah')} ${a.number}`}
                        className="rounded-2xl px-4 py-3 active:bg-accent/60"
                        style={bgOf(a.surah, a.number, isPlaying)}
                      >
                        <Text className={cn('font-quran', hiddenOf(a.surah, a.number) && 'text-muted-foreground/60')} style={textStyle}>
                          {hiddenOf(a.surah, a.number) ? mask(a.text) : <AllahText text={a.text} />}{' '}
                          <Text className="font-quran" style={{ fontSize: size * 0.6, color: numberColor }}>{num(a.number)}</Text>
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <Text className="font-quran" style={textStyle}>
                  {seg.ayahs.map(a => {
                    const isPlaying = playing?.surah === a.surah && playing.ayah === a.number;
                    return (
                      <Text
                        key={a.number}
                        onPress={() => pick(a.surah, a.number)}
                        onLongPress={() => explain(a.surah, a.number)}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('ayah')} ${a.number}`}
                        style={bgOf(a.surah, a.number, isPlaying)}
                      >
                        <Text className={cn('font-quran', hiddenOf(a.surah, a.number) && 'text-muted-foreground/60')}>{hiddenOf(a.surah, a.number) ? mask(a.text) : <AllahText text={a.text} />}</Text>{' '}
                        <Text className="font-quran" style={{ fontSize: size * 0.6, color: numberColor }}>{num(a.number)}{annotationOf(a.surah, a.number)?.note ? ' ✎' : ''}</Text>{' '}
                      </Text>
                    );
                  })}
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
});

interface Props {
  /** Where to open: the page that holds this ayah. */
  surah: number;
  ayah: number;
  /** Called with the first ayah of the page when the page changes (the screen's title follows it). */
  onNavigate: (surah: number, ayah: number) => void;
}

/** A page-by-page mushaf you flip by swiping (page 1 on the right, like a printed mushaf). */
export function MushafView({ surah, ayah, onNavigate }: Props) {
  const { t, memorize, setMemorize } = useSettings();
  const { markRead } = useLibrary();
  const width = useContentWidth();
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const reveal = useCallback((key: string) => setRevealed(r => new Set(r).add(key)), []);
  const list = useRef<FlatList<number>>(null);
  const [listHeight, setListHeight] = useState(0);
  const [jumpOpen, setJumpOpen] = useState(false);
  const target = pageOfIndex(indexOf(surah, ayah));
  const [page, setPage] = useState(target);
  const pageRef = useRef(target);
  // The pages are listed 604 → 1 from left to right, so page 1 sits on the right and swiping right turns to the next page.
  const data = useMemo(() => Array.from({ length: TOTAL_PAGES }, (_, i) => TOTAL_PAGES - i), []);
  const indexOfPage = (p: number) => TOTAL_PAGES - p;

  const show = useCallback((p: number, animated: boolean) => {
    const next = Math.max(1, Math.min(TOTAL_PAGES, p));
    list.current?.scrollToIndex({ index: indexOfPage(next), animated });
  }, []);

  // Followed the address (a bookmark or "continue reading" opened another place).
  useEffect(() => {
    if (target !== pageRef.current) { pageRef.current = target; setPage(target); show(target, false); }
  }, [target, show]);

  // Showing or hiding the whole page while memorizing.
  const pageKeys = useMemo(() => {
    const [from, to] = pageRange(page);
    return Array.from({ length: to - from }, (_, i) => { const at = locate(from + i); return ayahKey(at.surah, at.ayah); });
  }, [page]);
  useEffect(() => { setRevealed(new Set()); }, [memorize]);
  const allShown = pageKeys.length > 0 && pageKeys.every(k => revealed.has(k));

  const settle = (p: number) => {
    if (p === pageRef.current) return;
    pageRef.current = p;
    setPage(p);
    setRevealed(new Set());
    const first = locate(pageRange(p)[0]);
    markRead(first.surah, first.ayah);
    onNavigate(first.surah, first.ayah);
  };

  const settleRef = useRef(settle);
  settleRef.current = settle;
  const turn = useCallback((dir: 1 | -1) => {
    const p = Math.max(1, Math.min(TOTAL_PAGES, pageRef.current + dir));
    if (p === pageRef.current) return;
    show(p, true);
    settleRef.current(p);
  }, [show]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    settle(TOTAL_PAGES - Math.max(0, Math.min(TOTAL_PAGES - 1, index)));
  };

  return (
    <View className="flex-1">
      <View className="flex-row items-center justify-between gap-2 px-3 py-2" style={{ direction: 'ltr' }}>
        <Button variant="outline" size="icon" className="size-11 rounded-full" disabled={page >= TOTAL_PAGES} onPress={() => { show(page + 1, true); settle(Math.min(TOTAL_PAGES, page + 1)); }} accessibilityLabel={t('mushafNextPage')}>
          <Icon as={ChevronLeft} className="size-5" />
        </Button>
        <Pressable onPress={() => setJumpOpen(true)} accessibilityRole="button" accessibilityLabel={t('goToTitle')} className="min-h-11 flex-row items-center gap-2 rounded-full border border-border px-4 active:bg-accent">
          <Text accessibilityLiveRegion="polite" className="text-sm text-muted-foreground">{t('mushafPage', { n: page, total: TOTAL_PAGES })}</Text>
          <Text className="text-sm font-medium">{t('goTo')}</Text>
        </Pressable>
        <Button variant="outline" size="icon" className="size-11 rounded-full" disabled={page <= 1} onPress={() => { show(page - 1, true); settle(Math.max(1, page - 1)); }} accessibilityLabel={t('mushafPrevPage')}>
          <Icon as={ChevronRight} className="size-5" />
        </Button>
      </View>
      {memorize ? (
        <View accessibilityRole="summary" className="mx-3 mb-2 gap-2 rounded-2xl bg-secondary px-3 py-2">
          <View className="flex-row items-center gap-2">
            <Icon as={Brain} className="size-4 text-primary" />
            <Text className="flex-1 text-sm text-secondary-foreground">{t('memorizeMushafHint')}</Text>
          </View>
          <View className="flex-row gap-2">
            <Button variant="outline" className="h-10 rounded-full px-4" onPress={() => setRevealed(allShown ? new Set() : new Set(pageKeys))}>
              <Icon as={allShown ? EyeOff : Eye} className="size-4" />
              <Text className="text-sm">{allShown ? t('hideAll') : t('revealAll')}</Text>
            </Button>
            <Button variant="ghost" className="h-10 rounded-full px-4" onPress={() => setMemorize(false)}>
              <Text className="text-sm">{t('memorizeOff')}</Text>
            </Button>
          </View>
        </View>
      ) : null}
      <FlatList
        ref={list}
        extraData={[memorize, revealed, listHeight]}
        onLayout={e => setListHeight(Math.floor(e.nativeEvent.layout.height))}
        data={data}
        keyExtractor={p => String(p)}
        horizontal
        pagingEnabled
        style={{ flex: 1, direction: 'ltr' }}
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={indexOfPage(target)}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        initialNumToRender={1}
        windowSize={3}
        maxToRenderPerBatch={2}
        removeClippedSubviews
        onMomentumScrollEnd={onEnd}
        renderItem={({ item }) => <MushafPage page={item} width={width} height={listHeight} memorize={memorize} revealed={revealed} onReveal={reveal} onTurn={turn} />}
      />
      <JumpSheet
        open={jumpOpen}
        onClose={() => setJumpOpen(false)}
        surah={surah}
        ayah={ayah}
        onPage={n => { show(n, false); settle(n); }}
        onAyah={(s, a) => { const p = pageOfIndex(indexOf(s, a)); show(p, false); settle(p); }}
      />
    </View>
  );
}
