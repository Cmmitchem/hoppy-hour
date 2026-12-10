import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  clampImposters,
  clampPlayers,
  IMPOSTER_MAX_PLAYERS,
  IMPOSTER_MIN_PLAYERS,
  maxImposters,
  suggestedImposters,
} from '@game-core/imposter';
import { Icon } from '@/components/icon';
import { IconButton, PressableScale, PrimaryButton, Screen } from '@/components/ui';
import { useImposter } from '@/state/imposter-provider';
import { color, font, imposterColor, MAX_FONT_SCALE, space } from '@/theme';

const rules = (showCategory: boolean) => [
  'Sit in a circle. Player 1 holds the phone first, then passes it to the left.',
  showCategory
    ? 'Everyone gets the same secret word. Except the imposter. They only get the category.'
    : 'Everyone gets the same secret word. Except the imposter. They get nothing.',
  'Tap to peek at your word. Tap again to hide it, then pass the phone.',
  'Take turns asking each other questions about the word. Answer without saying it.',
  'Vote out loud on who is faking it. Then tap Reveal.',
];

/** Imposter setup: how to play, number of players, number of imposters. Placeholder look until Claude Design. */
export function ImposterSetup() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useImposter();
  const [players, setPlayers] = useState(state.playerCount);
  const [imposters, setImposters] = useState(state.imposterCount);
  const [showCategory, setShowCategory] = useState(state.showCategory);

  const changePlayers = (next: number) => {
    const n = clampPlayers(next);
    if (n === players) return;
    Haptics.selectionAsync();
    setPlayers(n);
    setImposters(suggestedImposters(n)); // a new player count resets the imposters to the suggestion
  };
  const changeImposters = (next: number) => {
    const n = clampImposters(players, next);
    if (n === imposters) return;
    Haptics.selectionAsync();
    setImposters(n);
  };

  const start = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    dispatch({ type: 'START', playerCount: players, imposterCount: imposters, showCategory });
    router.push('/imposter/play');
  };

  const suggested = suggestedImposters(players);
  const max = maxImposters(players);

  return (
    <Screen>
      <View style={[styles.header, { marginTop: insets.top + 8 }]}>
        <IconButton icon="back" label="Back to games" onPress={() => router.back()} />
      </View>

      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.kicker}>IMPOSTER</Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.title} accessibilityRole="header">One of you is faking it.</Text>

        <View style={styles.rules}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.rulesTitle} accessibilityRole="header">How to play</Text>
          {rules(showCategory).map((rule, i) => (
            <View key={i} style={styles.ruleRow}>
              <View style={styles.ruleNum}><Text maxFontSizeMultiplier={1.2} style={styles.ruleNumText}>{i + 1}</Text></View>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.ruleText}>{rule}</Text>
            </View>
          ))}
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.imposterTip}>
            Imposter: blend in, and try to work out the word before anyone catches you.
          </Text>
        </View>

        <Stepper
          label="Players"
          value={players}
          caption={`${IMPOSTER_MIN_PLAYERS} to ${IMPOSTER_MAX_PLAYERS}`}
          canDecrease={players > IMPOSTER_MIN_PLAYERS}
          canIncrease={players < IMPOSTER_MAX_PLAYERS}
          onChange={changePlayers}
          unit="players"
        />
        <Stepper
          label="Imposters"
          value={imposters}
          caption={imposters === suggested ? 'Suggested for this group' : `Suggested: ${suggested} · Max: ${max}`}
          canDecrease={imposters > 1}
          canIncrease={imposters < max}
          onChange={changeImposters}
          unit={imposters === 1 ? 'imposter' : 'imposters'}
        />
        <View style={styles.stepper}>
          <View style={styles.stepperText}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperLabel}>Show category</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperCaption}>
              {showCategory ? 'The imposter sees the category as a hint.' : 'Off: the imposter gets nothing. Harder.'}
            </Text>
          </View>
          <Switch
            value={showCategory}
            onValueChange={(on) => {
              Haptics.selectionAsync();
              setShowCategory(on);
            }}
            trackColor={{ true: imposterColor.main, false: color.chip }}
            accessibilityLabel="Show the category to the imposter"
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <PrimaryButton label="Deal the words" onPress={start} />
      </View>
    </Screen>
  );
}

function Stepper({
  label,
  value,
  caption,
  canDecrease,
  canIncrease,
  onChange,
  unit,
}: {
  label: string;
  value: number;
  caption: string;
  canDecrease: boolean;
  canIncrease: boolean;
  onChange: (next: number) => void;
  unit: string;
}) {
  return (
    <View style={styles.stepper}>
      <View
        style={styles.stepperText}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: `${value} ${unit}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(e.nativeEvent.actionName === 'increment' ? value + 1 : value - 1)}
      >
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperLabel}>{label}</Text>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperCaption}>{caption}</Text>
      </View>
      <View style={styles.stepperControls} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <PressableScale onPress={() => onChange(value - 1)} disabled={!canDecrease} style={[styles.stepButton, !canDecrease && styles.stepDisabled]}>
          <Icon name="minus" color={canDecrease ? color.text : color.textFaint} />
        </PressableScale>
        <Text maxFontSizeMultiplier={1.2} style={styles.stepValue}>{value}</Text>
        <PressableScale onPress={() => onChange(value + 1)} disabled={!canIncrease} style={[styles.stepButton, !canIncrease && styles.stepDisabled]}>
          <Icon name="plus" color={canIncrease ? color.text : color.textFaint} />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: 56, marginHorizontal: space.lg, flexDirection: 'row', alignItems: 'center' },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.lg },
  kicker: { fontFamily: font.black, fontSize: 14, letterSpacing: 1.4, color: imposterColor.main, marginTop: space.sm },
  title: { fontFamily: font.black, fontSize: 34, lineHeight: 40, color: color.text, marginTop: -space.sm },
  rules: {
    borderRadius: 28,
    backgroundColor: imposterColor.surface,
    borderWidth: 2,
    borderColor: imposterColor.line,
    padding: space.xl,
    gap: space.md,
  },
  rulesTitle: { fontFamily: font.black, fontSize: 20, lineHeight: 26, color: color.text },
  ruleRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  ruleNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: imposterColor.main, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  ruleNumText: { fontFamily: font.black, fontSize: 14, color: imposterColor.onMain },
  ruleText: { flex: 1, fontFamily: font.semibold, fontSize: 16, lineHeight: 22, color: color.textSoft },
  imposterTip: { fontFamily: font.bold, fontSize: 15, lineHeight: 21, color: imposterColor.soft },
  stepper: {
    minHeight: 84,
    borderRadius: 24,
    backgroundColor: color.surface,
    borderWidth: 2,
    borderColor: color.line,
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  stepperText: { flex: 1, gap: 2 },
  stepperLabel: { fontFamily: font.black, fontSize: 20, lineHeight: 26, color: color.text },
  stepperCaption: { fontFamily: font.semibold, fontSize: 14, lineHeight: 19, color: color.textMuted },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: color.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.4 },
  stepValue: { minWidth: 40, textAlign: 'center', fontFamily: font.black, fontSize: 30, lineHeight: 36, color: color.text },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md },
});
