import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle } from 'react-native-svg';

import { Round } from '@game-core/types';
import { Papa } from '@/components/papa';
import { color, font, roundColor } from '@/theme';

const TOTAL_MS = 1600;
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * 5.6 Round transition: 1.6 s full-screen moment, then the first card of the round.
 * Glow 0.6→1 (250 ms), Papa pops from 200 ms with a heavy haptic, name slides up from 350 ms.
 * Reduce Motion: fade in 200 ms, hold, fade out 200 ms.
 */
export function RoundTransition({ round, onDone }: { round: Round; onDone: () => void }) {
  const reduced = useReducedMotion();
  const rc = roundColor[round];
  const screen = useSharedValue(0);
  const glow = useSharedValue(reduced ? 1 : 0.6);
  const papa = useSharedValue(reduced ? 1 : 0.5);
  const papaOpacity = useSharedValue(reduced ? 1 : 0);
  const nameY = useSharedValue(reduced ? 0 : 24);
  const nameOpacity = useSharedValue(reduced ? 1 : 0);

  useEffect(() => {
    const haptic = setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), reduced ? 0 : 200);
    screen.set(
      withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(TOTAL_MS - 400, withTiming(0, { duration: 200 }, () => scheduleOnRN(onDone)))
      )
    );
    if (!reduced) {
      glow.set(withTiming(1, { duration: 250, easing: EASE_OUT }));
      papaOpacity.set(withDelay(200, withTiming(1, { duration: 120 })));
      papa.set(withDelay(200, withSequence(withSpring(1.08, { duration: 220, dampingRatio: 0.5 }), withSpring(1, { duration: 200, dampingRatio: 0.8 }))));
      nameY.set(withDelay(350, withTiming(0, { duration: 300, easing: EASE_OUT })));
      nameOpacity.set(withDelay(350, withTiming(1, { duration: 300, easing: EASE_OUT })));
    }
    return () => clearTimeout(haptic);
    // Runs once per transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const screenStyle = useAnimatedStyle(() => ({ opacity: screen.get() }));
  const glowStyle = useAnimatedStyle(() => ({ transform: [{ scale: glow.get() }] }));
  const papaStyle = useAnimatedStyle(() => ({ opacity: papaOpacity.get(), transform: [{ scale: papa.get() }] }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: nameOpacity.get(), transform: [{ translateY: nameY.get() }] }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, screenStyle]}
      accessibilityRole="alert"
      accessibilityLabel={`Next up: ${rc.label}, ${rc.name}`}
      accessibilityLiveRegion="assertive"
    >
      <Animated.View style={[StyleSheet.absoluteFill, glowStyle]} pointerEvents="none">
        <Svg style={StyleSheet.absoluteFill}>
          <Circle cx="50%" cy="42%" r={300} fill={rc.main} opacity={0.12} />
          <Circle cx="50%" cy="42%" r={200} fill={rc.main} opacity={0.16} />
          <Circle cx="50%" cy="42%" r={120} fill={rc.main} opacity={0.18} />
        </Svg>
      </Animated.View>
      <View style={styles.content}>
        <Text style={styles.nextUp} maxFontSizeMultiplier={1.2}>NEXT UP</Text>
        <Animated.View style={papaStyle}>
          <Papa pose={round === Round.WelcomeToHell ? 'r3' : 'r2'} size={260} />
        </Animated.View>
        <Animated.View style={[styles.names, nameStyle]}>
          <Text style={[styles.roundLabel, { color: rc.names }]} maxFontSizeMultiplier={1.2}>{rc.label}</Text>
          <Text style={styles.roundName} maxFontSizeMultiplier={1.2}>{rc.name}</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: color.bg, zIndex: 10 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  nextUp: { marginBottom: 8, fontFamily: font.black, fontSize: 18, letterSpacing: 3.6, color: color.textMuted },
  names: { alignItems: 'center', marginTop: 18 },
  roundLabel: { fontFamily: font.black, fontSize: 56, lineHeight: 60 },
  roundName: { marginTop: 4, fontFamily: font.black, fontSize: 34, lineHeight: 40, color: color.text, textAlign: 'center' },
});
