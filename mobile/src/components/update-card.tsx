import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useSettings } from '@/context/settings';
import { useToast } from '@/context/toast';
import { useAppUpdate } from '@/hooks/use-app-update';
import { loadJSON, saveJSON } from '@/lib/storage';

const LATER_KEY = 'quran.updateLater';

/** A newer version exists but this one still works. "Later" hides the card until the version after that one. */
export function UpdateCard() {
  const { t } = useSettings();
  const toast = useToast();
  const update = useAppUpdate();
  const [later, setLater] = useState(() => loadJSON<string>(LATER_KEY, ''));
  if (update.state !== 'available' || later === update.latest) return null;
  return (
    <View className="gap-3 rounded-2xl border border-border bg-card p-4">
      <Text className="text-base font-medium">{t('updateAvailable')}</Text>
      <View className="flex-row gap-2">
        <Button className="h-11 flex-1 rounded-xl" onPress={() => { Linking.openURL(update.store).catch(() => toast.error(t('updateFailed'))); }}>
          <Text>{t('updateNow')}</Text>
        </Button>
        <Button variant="secondary" className="h-11 flex-1 rounded-xl" onPress={() => { saveJSON(LATER_KEY, update.latest); setLater(update.latest); }}>
          <Text>{t('updateLater')}</Text>
        </Button>
      </View>
    </View>
  );
}
