import {
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { BetaGate } from '@/beta/beta-gate';
import { GameProvider } from '@/state/game-provider';
import { color } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bg }}>
      <KeyboardProvider>
      <GameProvider>
        <StatusBar style="light" />
        <BetaGate>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="players" />
          {/* No swipe-back during a game: End game asks first. */}
          <Stack.Screen name="play" options={{ gestureEnabled: false }} />
          <Stack.Screen name="game-over" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="imposter" />
        </Stack>
        </BetaGate>
      </GameProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
