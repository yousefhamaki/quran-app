import { useEffect, useState } from 'react';
import { Image, Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { usePlayer } from '@/context/player';
import { useSettings } from '@/context/settings';

/** Shown instead of the whole app when the installed version is too old. The only way on is the store. */
export function UpdateRequired({ store }: { store: string }) {
  const { t } = useSettings();
  const { stop } = usePlayer();
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);

  // The player's controls are gone with the rest of the app, so a recitation must not keep playing behind this screen.
  useEffect(() => { stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ScrollView
      style={{ flex: 1, width: '100%' }}
      contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 28, paddingHorizontal: 28, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
    >
      <Image source={require('../../assets/icon.png')} style={{ width: 104, height: 104, borderRadius: 24 }} accessibilityIgnoresInvertColors accessible={false} />
      <View className="gap-3" style={{ maxWidth: 420 }}>
        <Text accessibilityRole="header" className="text-center text-2xl font-semibold">{t('updateTitle')}</Text>
        <Text className="text-center text-base text-muted-foreground" style={{ lineHeight: 26 }}>{t('updateBody')}</Text>
      </View>
      <View className="w-full gap-3" style={{ maxWidth: 420 }}>
        <Button className="h-14 rounded-2xl" onPress={() => { setFailed(false); Linking.openURL(store).catch(() => setFailed(true)); }}>
          <Text className="text-base font-semibold">{t('updateNow')}</Text>
        </Button>
        {failed ? <Text accessibilityRole="alert" className="text-center text-sm text-destructive">{t('updateFailed')}</Text> : null}
      </View>
    </ScrollView>
  );
}
