import { Fragment } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { cardBadge } from '@game-core/formats';
import { cardsRemaining } from '@game-core/rule-tracker';
import type { ActiveRule, HydratedCard } from '@game-core/types';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { useGame } from '@/state/game-provider';
import { color, familyColor, font, MAX_FONT_SCALE, roundColor } from '@/theme';
import { splitNames } from './play/game-card';

function timeLeft(rule: ActiveRule, index: number): { text: string; urgent: boolean } {
  switch (rule.duration.kind) {
    case 'game':
      return { text: 'Until the end of the game', urgent: false };
    case 'round':
      return { text: 'Until this round ends', urgent: false };
    case 'cards': {
      const left = cardsRemaining(rule, index) ?? 0;
      if (left === 0) return { text: 'Ends after this card', urgent: true };
      return { text: `${left} more card${left === 1 ? '' : 's'}`, urgent: false };
    }
  }
}

/** 5.4 Rules & curses in play. Shown over the card screen; the card underneath never advances. */
export function RulesSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const rules = state.activeRules;
  const names = state.players.map((p) => p.name);
  const cardById = new Map<string, HydratedCard>(state.deck.map((c) => [c.id, c]));

  return (
    <BottomSheet title="Rules & curses in play" count={rules.length} onClose={onClose}>

      {rules.length === 0 ? (
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.empty}>No rules or curses yet. When a card starts one, it shows up here.</Text>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
          {rules.map((rule) => {
            const source = cardById.get(rule.id.split('@')[0]);
            const badge = source ? cardBadge(source) : { label: 'Rule', family: 'inPlay' as const };
            const fam = familyColor[badge.family];
            const left = timeLeft(rule, state.currentCardIndex);
            return (
              <Animated.View key={rule.id} exiting={FadeOut.duration(180)} layout={LinearTransition.duration(220)} style={styles.row}>
                <View style={styles.rowBody}>
                  <View style={[styles.badge, { backgroundColor: fam.bg }]}>
                    <Text maxFontSizeMultiplier={1.2} style={[styles.badgeText, { color: fam.fg }]}>{badge.label.toUpperCase()}</Text>
                  </View>
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.ruleText}>
                    {splitNames(rule.text, names).map(({ part, isName }, i) =>
                      isName ? (
                        <Text key={i} style={[styles.name, { color: roundColor[rule.round].names }]}>{part}</Text>
                      ) : (
                        <Fragment key={i}>{part}</Fragment>
                      )
                    )}
                  </Text>
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.left, left.urgent && styles.leftUrgent]}>{left.text}</Text>
                </View>
                <PressableScale
                  onPress={() => dispatch({ type: 'REMOVE_RULE', payload: { id: rule.id } })}
                  accessibilityLabel="End this rule now"
                  style={styles.end}
                >
                  <Icon name="close" size={18} color={color.text} />
                </PressableScale>
              </Animated.View>
            );
          })}
        </ScrollView>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  empty: { marginTop: 8, marginBottom: 12, fontFamily: font.semibold, fontSize: 17, lineHeight: 23, color: color.textMuted, textAlign: 'center' },
  list: { gap: 10 },
  row: { borderRadius: 22, backgroundColor: color.surface2, paddingVertical: 14, paddingLeft: 16, paddingRight: 6, flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  rowBody: { flex: 1, gap: 8 },
  badge: { alignSelf: 'flex-start', height: 24, paddingHorizontal: 11, borderRadius: 12, justifyContent: 'center' },
  badgeText: { fontFamily: font.black, fontSize: 12, letterSpacing: 1.2 },
  ruleText: { fontFamily: font.bold, fontSize: 17, lineHeight: 23, color: color.text },
  name: { fontFamily: font.black },
  left: { fontFamily: font.semibold, fontSize: 14, lineHeight: 18, color: color.textMuted },
  leftUrgent: { fontFamily: font.black, color: '#FDA4AF' },
  end: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.line, alignItems: 'center', justifyContent: 'center' },
});
