import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  cubicBezier,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GamePhase } from '@game-core/types';
import { confirm } from '@/components/confirm';
import { Icon } from '@/components/icon';
import { GlowBackground, IconButton, PressableScale, Screen } from '@/components/ui';
import { useGame } from '@/state/game-provider';
import { color, font, MAX_FONT_SCALE, roundColor, space } from '@/theme';
import { GameCardFace } from './game-card';
import { RoundTransition } from './round-transition';
import { AddPlayerSheet } from '../add-player-sheet';
import { RulesSheet } from '../rules-sheet';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 600;

/** 5.3 Card screen. Source: docs/design/CardR1–R3, EndConfirm, MotionSpecs. */
export function Play() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { state, dispatch } = useGame();
  const reduced = useReducedMotion();
  const { deck, currentCardIndex, currentRound, activeRules, players, phase } = state;
  const card = deck[currentCardIndex];
  const round = roundColor[currentRound];

  // ── Round transition: shows when the round on screen changes ──
  const [shownRound, setShownRound] = useState(currentRound);
  const [transition, setTransition] = useState<typeof currentRound | null>(null);
  if (currentRound !== shownRound) {
    // React's pattern for state that follows a changed value: update during render.
    setShownRound(currentRound);
    setTransition(currentRound);
  }

  // ── Sheets (shown over this screen) ──
  const [sheet, setSheet] = useState<'rules' | 'addPlayer' | null>(null);

  // ── Game over ──
  useEffect(() => {
    if (phase === GamePhase.GameOver) router.replace('/game-over');
  }, [phase]);

  // ── Card flip: out 160 ms (rotateY 0→−90, translateX 0→−24), swap, in spring (90→0) ──
  const rot = useSharedValue(0);
  const tx = useSharedValue(0);
  const fade = useSharedValue(1);
  const press = useSharedValue(1);
  const flipping = useRef(false);

  const advance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({ type: 'NEXT_CARD' });
  };

  const flip = () => {
    if (flipping.current || transition !== null || sheet !== null || phase !== GamePhase.Playing) return;
    flipping.current = true;
    if (reduced) {
      fade.set(withTiming(0, { duration: 75 }, () => scheduleOnRN(advance)));
      return;
    }
    tx.set(withTiming(-24, { duration: 160, easing: EASE_IN_OUT }));
    rot.set(withTiming(-90, { duration: 160, easing: EASE_IN_OUT }, () => scheduleOnRN(advance)));
  };

  // When the new card is in state, bring it in from the other side.
  useEffect(() => {
    if (!flipping.current) return;
    flipping.current = false;
    if (reduced) {
      fade.set(withTiming(1, { duration: 75 }));
      return;
    }
    rot.set(90);
    tx.set(0);
    rot.set(withSpring(0, { duration: 300, dampingRatio: 0.85 }));
  }, [currentCardIndex, reduced, fade, rot, tx]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ perspective: 1200 }, { translateX: tx.get() }, { rotateY: `${rot.get()}deg` }, { scale: press.get() }],
  }));

  const tap = useTapGesture({
    runOnJS: true,
    onBegin: () => press.set(withTiming(reduced ? 0.985 : 0.97, { duration: 90, easing: Easing.out(Easing.quad) })),
    onFinalize: () => press.set(withSpring(1, { duration: 200, dampingRatio: 1 })),
    onActivate: () => flip(),
  });
  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-15, 15],
    failOffsetY: [-20, 20],
    onDeactivate: (e) => {
      if (!e.canceled && (e.translationX <= -SWIPE_DISTANCE || e.velocityX <= -SWIPE_VELOCITY)) flip();
    },
  });
  const gesture = useCompetingGestures(tap, pan);

  // ── Rules badge pop when a new rule starts ──
  const badgeScale = useSharedValue(1);
  const lastRuleCount = useRef(activeRules.length);
  useEffect(() => {
    if (activeRules.length > lastRuleCount.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (!reduced) badgeScale.set(withSequence(withSpring(1.35, { duration: 150, dampingRatio: 0.5 }), withSpring(1, { duration: 150, dampingRatio: 0.7 })));
    }
    lastRuleCount.current = activeRules.length;
  }, [activeRules.length, reduced, badgeScale]);
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: badgeScale.get() }] }));

  // ── Header actions ──
  function confirmEnd() {
    confirm({
      title: 'End the game?',
      message: "You'll lose this deck and every rule in play. No take-backs.",
      cancelLabel: 'Keep playing',
      confirmLabel: 'End game',
      destructive: true,
      onConfirm: () => {
        dispatch({ type: 'RESTART_GAME' });
        router.dismissTo('/');
      },
    });
  }
  function confirmReshuffle() {
    confirm({
      title: 'Reshuffle?',
      message: 'You get a new deck from Round 1. Rules in play end.',
      confirmLabel: 'Reshuffle',
      onConfirm: () => dispatch({ type: 'REFRESH_DECK' }),
    });
  }

  if (!card) return <Screen />;

  const total = deck.length;
  const progress = total ? (currentCardIndex + 1) / total : 0;

  return (
    <Screen>
      <GlowBackground cx={width - 12} cy={153 + insets.top - 54} r={120} opacity={0.16} />

      {/* Progress: a fixed teal → orange → pink gradient, revealed by width */}
      <View
        style={[styles.progressTrack, { top: insets.top }]}
        accessibilityRole="progressbar"
        accessibilityLabel={`Card ${currentCardIndex + 1} of ${total}`}
        accessibilityValue={{ min: 0, max: total, now: currentCardIndex + 1 }}
      >
        <Animated.View style={[styles.progressFill, { width: `${progress * 100}%` }, !reduced && progressAnim]}>
          <LinearGradient
            colors={[roundColor[1].main, roundColor[2].main, roundColor[3].main]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width, height: 6 }}
          />
        </Animated.View>
      </View>

      <View style={[styles.header, { marginTop: insets.top + 14 }]}>
        <IconButton icon="close" label="End game" onPress={confirmEnd} />
        <View style={styles.headerMid}>
          <View style={styles.roundRow}>
            <View style={[styles.roundDot, { backgroundColor: round.main }]} />
            <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.roundText}>{round.label} · {round.name}</Text>
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.cardCount}>Card {currentCardIndex + 1} of {total}</Text>
        </View>
        <IconButton icon="shuffle" label="Reshuffle and restart from Round 1" onPress={confirmReshuffle} />
      </View>

      <GestureDetector gesture={gesture}>
        <Animated.View
          style={[styles.cardWrap, cardStyle]}
          accessible
          accessibilityRole="button"
          accessibilityLabel={`${card.text}`}
          accessibilityHint="Double-tap for the next card"
          onAccessibilityTap={flip}
        >
          <GameCardFace card={card} players={players} />
        </Animated.View>
      </GestureDetector>

      <View style={styles.tapHint} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[styles.tapHintInner, !reduced && tapPulse]}>
          <Icon name="tap" size={18} strokeWidth={2.2} color={color.textMuted} />
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.tapHintText}>Tap anywhere to continue</Text>
        </Animated.View>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <PressableScale
          onPress={() => setSheet('rules')}
          accessibilityLabel={`Rules and curses, ${activeRules.length} in play`}
          containerStyle={styles.half}
          style={[styles.bottomButton, styles.rulesButton]}
        >
          <Animated.View style={[styles.ruleBadge, badgeStyle]}>
            <Text maxFontSizeMultiplier={1.2} style={styles.ruleBadgeText}>{activeRules.length}</Text>
          </Animated.View>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.bottomText}>Rules</Text>
        </PressableScale>
        <PressableScale
          onPress={() => setSheet('addPlayer')}
          accessibilityLabel="Add a player"
          containerStyle={styles.half}
          style={[styles.bottomButton, styles.addButton]}
        >
          <Icon name="userPlus" size={24} color={color.onAction} />
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.bottomText, { color: color.onAction }]}>Add player</Text>
        </PressableScale>
      </View>

      {sheet === 'rules' && <RulesSheet onClose={() => setSheet(null)} />}
      {sheet === 'addPlayer' && <AddPlayerSheet onClose={() => setSheet(null)} />}

      {transition !== null && <RoundTransition round={transition} onDone={() => setTransition(null)} />}
    </Screen>
  );
}

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

/** Reanimated CSS styles (kept out of StyleSheet.create, which does not type them). */
const progressAnim = { transitionProperty: 'width', transitionDuration: '250ms', transitionTimingFunction: EASE_OUT } as const;
/** Tap hint pulse: opacity 1 ↔ 0.55, 1.6 s per cycle. */
const tapPulse = {
  animationName: { from: { opacity: 1 }, to: { opacity: 0.55 } },
  animationDuration: '800ms',
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
} as const;

const styles = StyleSheet.create({
  progressTrack: { position: 'absolute', left: 0, right: 0, height: 6, backgroundColor: '#211A2E', overflow: 'hidden' },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden', borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  header: { height: 56, marginHorizontal: space.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  headerMid: { flex: 1, alignItems: 'center', gap: 2 },
  roundRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roundDot: { width: 10, height: 10, borderRadius: 5 },
  roundText: { fontFamily: font.black, fontSize: 16, lineHeight: 22, color: color.text },
  cardCount: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18, color: color.textMuted },
  cardWrap: { flex: 1, marginTop: 12, marginHorizontal: space.lg },
  tapHint: { height: 34, alignItems: 'center', justifyContent: 'center' },
  tapHintInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tapHintText: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: color.textMuted },
  bottomBar: { flexDirection: 'row', gap: 12, paddingHorizontal: space.lg },
  half: { flex: 1 },
  bottomButton: { height: 64, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  rulesButton: { borderWidth: 2, borderColor: color.line, backgroundColor: color.surface },
  addButton: { backgroundColor: color.action },
  bottomText: { fontFamily: font.black, fontSize: 18, color: color.text },
  ruleBadge: { minWidth: 32, height: 32, paddingHorizontal: 9, borderRadius: 16, backgroundColor: color.badge, alignItems: 'center', justifyContent: 'center' },
  ruleBadgeText: { fontFamily: font.black, fontSize: 17, color: color.onBadge },
});
