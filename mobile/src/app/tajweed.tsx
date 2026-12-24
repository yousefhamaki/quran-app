import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useUniwind } from 'uniwind';
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react-native';
import { AppHeader } from '@/components/app-header';
import { AllahText } from '@/components/allah-text';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { fetchAyahText } from '@/lib/dailyayah';
import { tajweedColor } from '@/lib/tajweed';
import { GROUPS, lessonsOf, searchLessons, type Lesson } from '@/lib/tajweed-lessons';
import { germanOf } from '@/lib/content-de';
import { useSettings } from '@/context/settings';
import { useSurahs } from '@/context/surahs';

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-1">
      <Text className="text-xs font-medium uppercase tracking-wide text-primary">{title}</Text>
      {children}
    </View>
  );
}

/** The ayah of the example, fetched when the lesson is opened. */
function ExampleAyah({ lesson }: { lesson: Lesson }) {
  const { surah, ayah } = lesson.example;
  const [ar, setAr] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetchAyahText({ surah, ayah }).then(v => !cancelled && setAr(v.ar)).catch(() => !cancelled && setAr(''));
    return () => { cancelled = true; };
  }, [surah, ayah]);
  if (ar === null) return <View className="h-12 rounded-xl bg-muted" />;
  if (ar === '') return null;
  return <Text className="font-quran text-xl" style={{ lineHeight: 46, paddingVertical: 4, writingDirection: 'rtl' }}><AllahText text={ar} /></Text>;
}

function LessonCard({ lesson, open, onToggle }: { lesson: Lesson; open: boolean; onToggle: () => void }) {
  const router = useRouter();
  const { t, isRTL, tx } = useSettings();
  const { theme } = useUniwind();
  const { byNumber } = useSurahs();
  const color = tajweedColor(lesson.cls, theme === 'dark');
  const s = byNumber(lesson.example.surah);
  const surahName = s ? (isRTL ? s.name : s.englishName) : `#${lesson.example.surah}`;

  return (
    <View className={cn('rounded-2xl border bg-card', open ? 'border-primary/50' : 'border-border')}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} className="min-h-14 flex-row items-center gap-3 px-4 py-3 active:bg-accent/50">
        <View className="size-4 rounded-full border border-border" style={color ? { backgroundColor: color, borderColor: color } : undefined} />
        <Text className="flex-1 text-base font-medium">{tx(lesson.ar, lesson.en)}</Text>
        <Icon as={ChevronDown} className={cn('size-5 text-muted-foreground', open && 'rotate-180')} />
      </Pressable>
      {open ? (
        <View className="gap-4 border-t border-border p-4">
          <Block title={t('tajweedWhen')}><Text className="text-base leading-7">{tx(lesson.whenAr, lesson.whenEn)}</Text></Block>
          <Block title={t('tajweedHow')}><Text className="text-base leading-7">{tx(lesson.howAr, lesson.howEn)}</Text></Block>
          {lesson.letters ? (
            <Block title={t('tajweedLetters')}>
              <Text className="font-quran text-2xl" style={{ lineHeight: 52, paddingVertical: 4, writingDirection: 'rtl', textAlign: 'right', color }}>{lesson.letters}</Text>
            </Block>
          ) : null}
          <Block title={`${t('tajweedExample')} · ${surahName} ${lesson.example.ayah}`}>
            <Text className="font-quran text-2xl" style={{ lineHeight: 52, paddingVertical: 4, writingDirection: 'rtl', textAlign: 'right', color }}>{lesson.example.word}</Text>
            <ExampleAyah lesson={lesson} />
          </Block>
          <Button variant="outline" className="h-11 self-start rounded-xl" onPress={() => router.push({ pathname: '/surah/[id]', params: { id: String(lesson.example.surah), ayah: String(lesson.example.ayah) } })}>
            <Text>{t('tajweedOpen')}</Text>
            <Icon as={ArrowRight} className="size-4 rtl:rotate-180" />
          </Button>
        </View>
      ) : null}
    </View>
  );
}

export default function TajweedLessonsScreen() {
  const router = useRouter();
  const { settings, t, tx } = useSettings();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const found = useMemo(() => (query.trim() ? searchLessons(query, settings.lang === 'de' ? germanOf : undefined) : null), [query, settings.lang]);
  const toggle = (id: string) => setOpen(o => (o === id ? null : id));

  return (
    <View className="flex-1 bg-background">
      <AppHeader title={t('tajweedLessonsTitle')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/more'))} />
      <ScrollView contentContainerClassName="gap-3 px-4 pb-44 pt-5" keyboardShouldPersistTaps="handled">
        <Text className="px-1 text-sm leading-6 text-muted-foreground">{t('tajweedLessonsIntro')}</Text>

        <View className="justify-center" accessibilityRole="search">
          <View className="pointer-events-none absolute start-4 z-10"><Icon as={Search} className="size-5 text-muted-foreground" /></View>
          <Input value={query} onChangeText={setQuery} placeholder={t('tajweedSearch')} accessibilityLabel={t('tajweedSearch')} className="h-13 rounded-2xl bg-card ps-12 pe-12 text-base" returnKeyType="search" />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel={t('clear')} className="absolute end-2 size-10 items-center justify-center rounded-full">
              <Icon as={X} className="size-5 text-muted-foreground" />
            </Pressable>
          ) : null}
        </View>

        {found ? (
          found.length === 0 ? (
            <Text accessibilityRole="alert" className="rounded-2xl bg-muted p-5 text-center text-sm text-muted-foreground">{t('tajweedNoResults')}</Text>
          ) : (
            found.map(l => <LessonCard key={l.id} lesson={l} open={open === l.id} onToggle={() => toggle(l.id)} />)
          )
        ) : (
          GROUPS.map(g => (
            <View key={g.id} className="gap-2">
              <Text accessibilityRole="header" className="px-1 pt-3 text-sm font-medium text-muted-foreground">{tx(g.ar, g.en)}</Text>
              {lessonsOf(g.id).map(l => <LessonCard key={l.id} lesson={l} open={open === l.id} onToggle={() => toggle(l.id)} />)}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
