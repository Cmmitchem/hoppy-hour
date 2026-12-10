import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Papa } from '@/components/papa';
import { GlowBackground, PrimaryButton, Screen, SecondaryButton } from '@/components/ui';
import { useGame } from '@/state/game-provider';
import { color, font, MAX_FONT_SCALE } from '@/theme';

const CONFETTI = ['#C026D3', '#7C3AED', '#E879F9', '#14B8A6', '#F97316', '#EC4899', '#FACC15', '#7EE08A'];

/** 60 pieces in brand and round colors fall and spin once (2.4 s). Static under Reduce Motion. */
function Confetti() {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: ((i * 37 + 11) % 97) / 100 * width,
        top: ((i * 53 + 7) % 45) / 100 * height,
        w: 6 + (i % 3) * 2,
        h: 12 + (i % 4) * 2,
        color: CONFETTI[i % CONFETTI.length],
        rotate: (i * 47) % 180,
        delay: (i % 10) * 60,
      })),
    [width, height]
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            { position: 'absolute', left: p.left, top: p.top, width: p.w, height: p.h, borderRadius: 2, backgroundColor: p.color, transform: [{ rotate: `${p.rotate}deg` }] },
            !reduced && {
              animationName: {
                from: { transform: [{ translateY: -p.top - 40 }, { rotate: `${p.rotate}deg` }] },
                to: { transform: [{ translateY: 0 }, { rotate: `${p.rotate + 540}deg` }] },
              },
              animationDuration: '2400ms',
              animationDelay: `${p.delay}ms`,
              animationFillMode: 'backwards',
              animationTimingFunction: 'ease-out',
            },
          ]}
        />
      ))}
    </View>
  );
}

/** 5.7 Game over. Source: docs/design/GameOver.dc.html */
export function GameOver() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const played = Math.min(state.currentCardIndex, state.deck.length);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <Screen>
      <GlowBackground cy={270} r={170} opacity={0.22} />
      <Confetti />
      <View style={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.hero}>
          <Papa pose="over" size={240} />
          <Text maxFontSizeMultiplier={1.2} style={styles.title} accessibilityRole="header">Game Over!</Text>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.sub}>Hope you had a blast!</Text>
          {played > 0 && (
            <View style={styles.stat}><Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.statText}>{played} cards played</Text></View>
          )}
        </View>
        <View style={styles.buttons}>
          <PrimaryButton
            label="Play Again"
            onPress={() => {
              dispatch({ type: 'RESTART_GAME' });
              router.dismissTo('/');
            }}
          />
          <SecondaryButton
            label="New Players"
            onPress={() => {
              dispatch({ type: 'GO_TO_PLAYER_ENTRY' });
              router.dismissTo('/players');
            }}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: 16, justifyContent: 'space-between' },
  hero: { alignItems: 'center', gap: 8 },
  title: { marginTop: 8, fontFamily: font.black, fontSize: 50, lineHeight: 56, color: color.accent, textAlign: 'center' },
  sub: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24, color: color.textMuted },
  stat: { marginTop: 8, height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.chip, justifyContent: 'center' },
  statText: { fontFamily: font.black, fontSize: 15, color: color.textSoft },
  buttons: { gap: 12 },
});
