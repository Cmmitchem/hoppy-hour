import { router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { Papa } from '@/components/papa';
import { GlowBackground, PressableScale, Screen } from '@/components/ui';
import { GAMES } from '@/games';
import { color, font, MAX_FONT_SCALE, space } from '@/theme';

/** 5.1 Home: Papa, the game menu, 18+ badge. Source: docs/design/Home.dc.html */
export function Home() {
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <GlowBackground cy={226 + insets.top - 54} sparkles={false} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + space.xxl }]}
        bounces={false}
      >
        <View style={styles.badgeRow}>
          <View style={styles.badge18} accessibilityLabel="18 plus, adults only">
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.badge18Big}>18+</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.badge18Text}>ADULTS ONLY</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.papaWrap}>
            <Papa pose="home" size={PAPA_SIZE} />
            <Twinkles />
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.title} accessibilityRole="header">
            <Text style={{ color: color.accent }}>Hoppy</Text> Hour
          </Text>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.tagline}>One phone. Zero chill.</Text>
        </View>

        <View style={styles.tiles}>
          {GAMES.map((game) =>
            game.status === 'available' ? (
              <PressableScale
                key={game.id}
                accessibilityLabel={`Play ${game.name}. ${game.tagline} ${game.players}.`}
                onPress={() => router.push(game.route)}
                style={[styles.tile, { borderColor: game.border }]}
              >
                <View style={styles.tileIcon}><Icon name={game.icon} size={30} color={game.accent} strokeWidth={2.2} /></View>
                <View style={styles.tileText}>
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.tileName}>{game.name}</Text>
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.tileTagline}>{game.tagline} {game.players}.</Text>
                </View>
                <View style={styles.playDot}><Icon name="play" size={22} color={color.onAction} /></View>
              </PressableScale>
            ) : (
              <View
                key={game.id}
                style={styles.lockedTile}
                accessible
                accessibilityLabel={`${game.name}, locked, coming soon`}
                accessibilityState={{ disabled: true }}
              >
                <View style={styles.lockIcon}><Icon name="lock" size={24} color={color.textMuted} strokeWidth={2.2} /></View>
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.lockedName}>{game.name}</Text>
                <View style={styles.soon}><Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.soonText}>Coming soon</Text></View>
              </View>
            )
          )}
        </View>

        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.responsible}>Drink responsibly. Never drink and drive.</Text>
      </ScrollView>
    </Screen>
  );
}

const PAPA_SIZE = 230;

/** Sparkles around Papa: position (top-left, in pt), size, color. Clear of the face; one glints off the glass. */
const SPARKLES = [
  { x: -6, y: 28, size: 20, fill: '#F472B6' },
  { x: 108, y: -10, size: 14, fill: '#E879F9' },
  { x: 196, y: 4, size: 16, fill: '#F472B6' },
  { x: 214, y: 92, size: 18, fill: '#E879F9' },
  { x: 6, y: 150, size: 13, fill: '#F472B6' },
  { x: -16, y: 92, size: 11, fill: '#E879F9' },
];

/** One glint: fade in 280 ms with a small twist and pop, then fade out 620 ms. */
const GLINT_IN_MS = 280;
const GLINT_OUT_MS = 620;
/** Each sparkle waits a random time between glints, so the shimmer never repeats a pattern. */
const GAP_MIN_MS = 1200;
const GAP_MAX_MS = 3800;
const FIRST_MAX_MS = 2400;

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

function Twinkles() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {SPARKLES.map((s, i) => (
        <Sparkle key={i} {...s} />
      ))}
    </View>
  );
}

/** One sparkle with its own random timer. Reduce Motion: still, at the old 55 % opacity. */
function Sparkle({ x, y, size, fill }: { x: number; y: number; size: number; fill: string }) {
  const reduced = useReducedMotion();
  const glint = useSharedValue(0); // 0 = dark, 1 = brightest
  const spin = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = (wait: number) => {
      timer = setTimeout(() => {
        spin.set(0);
        spin.set(withTiming(45, { duration: GLINT_IN_MS + GLINT_OUT_MS, easing: Easing.out(Easing.quad) }));
        glint.set(
          withSequence(
            withTiming(1, { duration: GLINT_IN_MS, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: GLINT_OUT_MS, easing: Easing.in(Easing.quad) }),
          ),
        );
        // The gap starts with the glint, so it is always longer than the glint.
        schedule(randomBetween(GAP_MIN_MS, GAP_MAX_MS));
      }, wait);
    };
    schedule(randomBetween(0, FIRST_MAX_MS));
    return () => clearTimeout(timer);
  }, [reduced, glint, spin]);

  const animated = useAnimatedStyle(() => ({
    opacity: glint.get(),
    transform: [{ scale: 0.4 + 0.75 * glint.get() }, { rotate: `${spin.get()}deg` }],
  }));

  return (
    <Animated.View style={[{ position: 'absolute', left: x, top: y, width: size, height: size }, reduced ? { opacity: 0.55 } : animated]}>
      <Svg width={size} height={size} viewBox="0 0 22 22">
        <Path d="M11 0 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill={fill} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  papaWrap: { width: PAPA_SIZE, height: PAPA_SIZE },
  content: { flexGrow: 1, paddingHorizontal: space.lg },
  badgeRow: { alignItems: 'flex-end' },
  badge18: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: color.accent,
  },
  badge18Big: { fontFamily: font.black, fontSize: 15, color: '#F0ABFC' },
  badge18Text: { fontFamily: font.black, fontSize: 13, letterSpacing: 0.5, color: '#F0ABFC' },
  hero: { alignItems: 'center', marginTop: 8, gap: 6 },
  title: { fontFamily: font.black, fontSize: 50, lineHeight: 56, color: color.text, textAlign: 'center' },
  tagline: { fontFamily: font.semibold, fontSize: 18, lineHeight: 24, color: color.textMuted, textAlign: 'center' },
  tiles: { marginTop: space.xxl, gap: space.lg, flexGrow: 1, justifyContent: 'flex-end' },
  tile: {
    minHeight: 150,
    borderRadius: 30,
    backgroundColor: color.surface,
    borderWidth: 3,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  tileIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: color.chip, alignItems: 'center', justifyContent: 'center' },
  tileText: { flex: 1, gap: 4 },
  tileName: { fontFamily: font.black, fontSize: 23, lineHeight: 28, color: color.text },
  tileTagline: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: '#C9BCDD' },
  playDot: { width: 52, height: 52, borderRadius: 26, backgroundColor: color.action, alignItems: 'center', justifyContent: 'center' },
  lockedTile: {
    minHeight: 96,
    borderRadius: 26,
    backgroundColor: '#130E1A',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: color.line,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  lockIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#1C1526', alignItems: 'center', justifyContent: 'center' },
  lockedName: { flex: 1, fontFamily: font.bold, fontSize: 21, lineHeight: 26, color: color.textMuted },
  soon: { height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: color.chip, justifyContent: 'center' },
  soonText: { fontFamily: font.black, fontSize: 13, color: color.textSoft },
  responsible: { marginTop: space.xxl, textAlign: 'center', fontFamily: font.semibold, fontSize: 13, lineHeight: 18, color: color.textMuted },
});
