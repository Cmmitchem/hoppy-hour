import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { ImposterPhase, ImposterRound, isImposter } from '@game-core/imposter';
import { confirm } from '@/components/confirm';
import { Icon } from '@/components/icon';
import { Papa } from '@/components/papa';
import { IconButton, PrimaryButton, Screen, SecondaryButton } from '@/components/ui';
import { useImposter } from '@/state/imposter-provider';
import { color, font, imposterColor, MAX_FONT_SCALE, space } from '@/theme';

const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);
/** After the word shows, ignore the hide tap for this long. A fast double-tap must not hide the word unseen. */
const MIN_SHOW_MS = 800;

/** Imposter play: pass the phone → discuss → reveal. Placeholder look until Claude Design. */
export function ImposterPlay() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useImposter();
  const { phase, round, currentPlayer, playerCount } = state;

  function endGame() {
    if (phase === ImposterPhase.Reveal) {
      router.dismissTo('/');
      return;
    }
    confirm({
      title: 'End the game?',
      message: 'You go back to the game menu. This word is gone.',
      cancelLabel: 'Keep playing',
      confirmLabel: 'End game',
      destructive: true,
      onConfirm: () => router.dismissTo('/'),
    });
  }

  if (!round || phase === ImposterPhase.Setup) return <Screen />;

  const subtitle =
    phase === ImposterPhase.Pass ? `Player ${currentPlayer} of ${playerCount}` : phase === ImposterPhase.Discuss ? 'Discuss' : 'Reveal';

  return (
    <Screen>
      <View style={[styles.header, { marginTop: insets.top + 8 }]}>
        <IconButton icon="close" label="End game" onPress={endGame} />
        <View style={styles.headerMid}>
          <Text maxFontSizeMultiplier={1.2} style={styles.headerTitle}>Imposter</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.headerSub}>{subtitle}</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      {phase === ImposterPhase.Pass && (
        <PassPhase
          key={round.word + round.imposters.join()}
          round={round}
          player={currentPlayer}
          showing={state.showing}
          showCategory={state.showCategory}
          onShow={() => dispatch({ type: 'SHOW' })}
          onHide={() => dispatch({ type: 'HIDE' })}
          bottomInset={insets.bottom}
        />
      )}
      {phase === ImposterPhase.Discuss && (
        <DiscussPhase round={round} onReveal={() => dispatch({ type: 'REVEAL' })} bottomInset={insets.bottom} />
      )}
      {phase === ImposterPhase.Reveal && (
        <RevealPhase
          round={round}
          onNewRound={() => dispatch({ type: 'NEW_ROUND' })}
          onChangePlayers={() => {
            router.back();
            dispatch({ type: 'RESET' });
          }}
          bottomInset={insets.bottom}
        />
      )}
    </Screen>
  );
}

// ─── Pass the phone ──────────────────────────────────────────────────────────

/**
 * Two taps for each player. Tap 1 flips the cover to show the word (or "You are the imposter").
 * Tap 2 flips it back to the cover for the next player. The swap happens edge-on, mid-flip,
 * so the next player's cover never shows the last player's word.
 */
function PassPhase({
  round,
  player,
  showing,
  showCategory,
  onShow,
  onHide,
  bottomInset,
}: {
  round: ImposterRound;
  player: number;
  showing: boolean;
  showCategory: boolean;
  onShow: () => void;
  onHide: () => void;
  bottomInset: number;
}) {
  const reduced = useReducedMotion();
  const rot = useSharedValue(0);
  const fade = useSharedValue(1);
  const press = useSharedValue(1);
  const busy = useRef(false);
  const shownAt = useRef(0);

  const unlock = () => {
    busy.current = false;
  };

  const turn = () => {
    if (busy.current) return;
    if (showing && Date.now() - shownAt.current < MIN_SHOW_MS) return;
    busy.current = true;
    // The same light tap for everyone: a different buzz would give the imposter away.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const commit = showing ? onHide : onShow;
    if (reduced) {
      fade.set(withTiming(0, { duration: 90 }, () => scheduleOnRN(commit)));
      return;
    }
    rot.set(withTiming(90, { duration: 150, easing: EASE_IN_OUT }, () => scheduleOnRN(commit)));
  };

  // The new face is in state: bring it in from the other side.
  useEffect(() => {
    if (showing) shownAt.current = Date.now();
    if (!busy.current) return;
    if (reduced) {
      fade.set(withTiming(1, { duration: 90 }, () => scheduleOnRN(unlock)));
      return;
    }
    rot.set(-90);
    rot.set(withSpring(0, { duration: 300, dampingRatio: 0.85 }, () => scheduleOnRN(unlock)));
  }, [showing, player, reduced, fade, rot]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: fade.get(),
    transform: [{ perspective: 1200 }, { rotateY: `${rot.get()}deg` }, { scale: press.get() }],
  }));

  const tap = useTapGesture({
    runOnJS: true,
    onBegin: () => press.set(withTiming(reduced ? 0.985 : 0.97, { duration: 90, easing: Easing.out(Easing.quad) })),
    onFinalize: () => press.set(withSpring(1, { duration: 200, dampingRatio: 1 })),
    onActivate: () => turn(),
  });

  const imposter = isImposter(round, player);
  const hint = showCategory ? ` Category: ${round.category}.` : '';
  const a11yLabel = !showing
    ? `Pass the phone to Player ${player}.`
    : imposter
      ? `You are the imposter. Try to blend in.${hint}`
      : `Your secret word is ${round.word}.${hint}`;
  const a11yHint = showing ? 'Double-tap to hide it, then pass the phone.' : 'Only this player looks. Double-tap to see your word.';

  return (
    <View style={[styles.passWrap, { paddingBottom: bottomInset + 12 }]}>
      <GestureDetector gesture={tap}>
        <Animated.View
          style={[styles.card, showing ? styles.cardFace : styles.cardCover, cardStyle]}
          accessible
          accessibilityRole="button"
          accessibilityLabel={a11yLabel}
          accessibilityHint={a11yHint}
          onAccessibilityTap={turn}
        >
          {!showing ? (
            <>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardKicker}>PASS THE PHONE TO</Text>
              <View style={styles.cardMid}>
                <Text maxFontSizeMultiplier={1.2} style={styles.coverPlayer} adjustsFontSizeToFit numberOfLines={1}>
                  Player {player}
                </Text>
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardBody}>
                  Only Player {player} looks. Everyone else, eyes off the screen.
                </Text>
              </View>
              <TapHint text="Tap to see your word" />
            </>
          ) : imposter ? (
            <>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardKicker}>SHHH…</Text>
              <View style={styles.cardMid}>
                <Text maxFontSizeMultiplier={1.2} style={styles.faceBig} adjustsFontSizeToFit numberOfLines={3}>
                  You are the imposter.
                </Text>
                {showCategory && <CategoryChip category={round.category} />}
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardBody}>
                  Try to blend in. Listen for clues and work out the word.
                </Text>
              </View>
              <TapHint text="Tap to hide it, then pass the phone" />
            </>
          ) : (
            <>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardKicker}>YOUR SECRET WORD</Text>
              <View style={styles.cardMid}>
                <Text maxFontSizeMultiplier={1.2} style={styles.faceBig} adjustsFontSizeToFit numberOfLines={3}>
                  {round.word}
                </Text>
                {showCategory && <CategoryChip category={round.category} />}
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.cardBody}>
                  Don&apos;t say it out loud. Somebody here doesn&apos;t know it.
                </Text>
              </View>
              <TapHint text="Tap to hide it, then pass the phone" />
            </>
          )}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

/** Shown on both faces when the setting is on, so the two faces keep the same layout. */
function CategoryChip({ category }: { category: string }) {
  return (
    <View style={styles.chip}>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.chipText}>Category: {category}</Text>
    </View>
  );
}

function TapHint({ text }: { text: string }) {
  return (
    <View style={styles.tapHint} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Icon name="tap" size={18} strokeWidth={2.2} color={color.textMuted} />
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.tapHintText}>{text}</Text>
    </View>
  );
}

// ─── Discuss ─────────────────────────────────────────────────────────────────

function DiscussPhase({ round, onReveal, bottomInset }: { round: ImposterRound; onReveal: () => void; bottomInset: number }) {
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  function confirmReveal() {
    confirm({
      title: 'Ready for the reveal?',
      message: 'Vote out loud first. Then everyone looks.',
      cancelLabel: 'Not yet',
      confirmLabel: 'Reveal',
      destructive: true,
      onConfirm: onReveal,
    });
  }

  return (
    <View style={styles.phase}>
      <ScrollView contentContainerStyle={styles.phaseContent} bounces={false}>
        <Papa pose="home" size={150} />
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.kicker}>EVERYONE HAS LOOKED</Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.phaseTitle} accessibilityRole="header">
          Player {round.starter} asks the first question.
        </Text>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.phaseBody}>
          Take turns asking each other about the word. Answer without saying it. When you think you know, vote out loud on who is faking it.
        </Text>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: bottomInset + 12 }]}>
        <PrimaryButton label="Reveal the imposter" onPress={confirmReveal} />
      </View>
    </View>
  );
}

// ─── Reveal ──────────────────────────────────────────────────────────────────

function RevealPhase({
  round,
  onNewRound,
  onChangePlayers,
  bottomInset,
}: {
  round: ImposterRound;
  onNewRound: () => void;
  onChangePlayers: () => void;
  bottomInset: number;
}) {
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  const many = round.imposters.length > 1;
  const names = round.imposters.map((p) => `Player ${p}`);
  const spoken = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];

  return (
    <View style={styles.phase}>
      <ScrollView contentContainerStyle={styles.phaseContent} bounces={false}>
        <View accessible accessibilityLabel={`The ${many ? 'imposters were' : 'imposter was'} ${spoken}.`} style={styles.revealBlock}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.kicker}>{many ? 'THE IMPOSTERS WERE' : 'THE IMPOSTER WAS'}</Text>
          {names.map((n) => (
            <Text key={n} maxFontSizeMultiplier={1.2} style={styles.revealName}>{n}</Text>
          ))}
        </View>
        <View style={styles.wordBox} accessible accessibilityLabel={`The word was ${round.word}. Category: ${round.category}.`}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.wordLabel}>The word was</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.wordValue} adjustsFontSizeToFit numberOfLines={2}>{round.word}</Text>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.wordLabel}>Category: {round.category}</Text>
        </View>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.phaseBody}>
          Caught them? The imposter drinks 3. Got away with it? Everyone else drinks 2.
        </Text>
      </ScrollView>
      <View style={[styles.footer, styles.footerStack, { paddingBottom: bottomInset + 12 }]}>
        <PrimaryButton label="New word" onPress={onNewRound} />
        <SecondaryButton label="Change players" onPress={onChangePlayers} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, marginHorizontal: space.lg, flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerMid: { flex: 1, alignItems: 'center', gap: 2 },
  headerTitle: { fontFamily: font.black, fontSize: 16, lineHeight: 22, color: color.text },
  headerSub: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18, color: color.textMuted },
  headerSpacer: { width: 48 },

  passWrap: { flex: 1, paddingHorizontal: space.lg, paddingTop: 12 },
  card: {
    flex: 1,
    borderRadius: 36,
    borderWidth: 3,
    padding: space.xxl,
    justifyContent: 'space-between',
  },
  // The cover is red. Both faces share one look, so nobody can spot the imposter from across the room.
  cardCover: { backgroundColor: imposterColor.deep, borderColor: imposterColor.main },
  cardFace: { backgroundColor: imposterColor.surface, borderColor: imposterColor.line },
  cardKicker: { fontFamily: font.black, fontSize: 14, letterSpacing: 1.4, color: imposterColor.soft, textAlign: 'center' },
  cardMid: { gap: space.lg, alignItems: 'center' },
  coverPlayer: { fontFamily: font.black, fontSize: 60, lineHeight: 68, color: color.text, textAlign: 'center' },
  faceBig: { fontFamily: font.black, fontSize: 46, lineHeight: 54, color: color.text, textAlign: 'center' },
  cardBody: { fontFamily: font.semibold, fontSize: 18, lineHeight: 25, color: color.textSoft, textAlign: 'center' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: imposterColor.line },
  chipText: { fontFamily: font.bold, fontSize: 17, lineHeight: 22, color: imposterColor.soft, textAlign: 'center' },
  tapHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  tapHintText: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: color.textMuted },

  phase: { flex: 1 },
  phaseContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: space.xxl, gap: space.lg },
  kicker: { fontFamily: font.black, fontSize: 14, letterSpacing: 1.4, color: imposterColor.main, textAlign: 'center' },
  phaseTitle: { fontFamily: font.black, fontSize: 32, lineHeight: 38, color: color.text, textAlign: 'center' },
  phaseBody: { fontFamily: font.semibold, fontSize: 17, lineHeight: 24, color: color.textMuted, textAlign: 'center' },
  revealBlock: { alignItems: 'center', gap: space.xs },
  revealName: { fontFamily: font.black, fontSize: 50, lineHeight: 58, color: imposterColor.main, textAlign: 'center' },
  wordBox: {
    alignSelf: 'stretch',
    borderRadius: 28,
    borderWidth: 2,
    borderColor: imposterColor.line,
    backgroundColor: imposterColor.surface,
    padding: space.xl,
    alignItems: 'center',
    gap: space.xs,
  },
  wordLabel: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: color.textMuted },
  wordValue: { fontFamily: font.black, fontSize: 36, lineHeight: 42, color: color.text, textAlign: 'center' },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
  footerStack: { gap: space.md },
});
