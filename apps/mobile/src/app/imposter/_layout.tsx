import { Stack } from 'expo-router';

import { ImposterProvider } from '@/state/imposter-provider';
import { color } from '@/theme';

/** The Imposter game: setup, then play (pass the phone, discuss, reveal). */
export default function ImposterLayout() {
  return (
    <ImposterProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="index" />
        {/* No swipe-back during a round: a swipe could show the word to the wrong player. */}
        <Stack.Screen name="play" options={{ gestureEnabled: false }} />
      </Stack>
    </ImposterProvider>
  );
}
