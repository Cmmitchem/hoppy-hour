import { LinearGradient } from 'expo-linear-gradient';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { cardBadge } from '@game-core/formats';
import { getRuleDuration } from '@game-core/rule-tracker';
import type { HydratedCard, Player } from '@game-core/types';
import { color, familyColor, font, MIN_CARD_TEXT, radius, roundColor, type } from '@/theme';

/** Splits card text so each player name can be drawn in the round color. Longest names first. */
export function splitNames(text: string, names: string[]): { part: string; isName: boolean }[] {
  const sorted = [...new Set(names)].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!sorted.length) return [{ part: text, isName: false }];
  const pattern = new RegExp(`(${sorted.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
  return text
    .split(pattern)
    .filter((part) => part !== '')
    .map((part) => ({ part, isName: sorted.includes(part) }));
}

function lastsLabel(card: HydratedCard): string | null {
  const d = getRuleDuration(card);
  if (!d) return null;
  if (d.kind === 'cards') return `Lasts ${d.count} cards`;
  if (d.kind === 'round') return 'Until round ends';
  return 'Until the end';
}

/** 5.3 The card face: gradient rim, format badge, "Lasts" chip, text with names in the round color. */
export function GameCardFace({ card, players }: { card: HydratedCard; players: Player[] }) {
  const badge = cardBadge(card);
  const fam = familyColor[badge.family];
  const lasts = lastsLabel(card);
  const nameColor = roundColor[card.round].names;
  const names = (card.playerIds ?? [])
    .map((id) => players.find((p) => p.id === id)?.name)
    .filter((n): n is string => !!n);

  return (
    <LinearGradient
      colors={[color.brandFrom, color.brandTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.rim}
    >
      <View style={styles.face}>
        <View style={styles.topRow}>
          <View style={[styles.badge, { backgroundColor: fam.bg }]}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.badgeText, { color: fam.fg }]}>{badge.label.toUpperCase()}</Text>
          </View>
          {lasts && (
            <View style={styles.lasts}>
              <Text maxFontSizeMultiplier={1.2} style={styles.lastsText}>{lasts}</Text>
            </View>
          )}
        </View>
        <View style={styles.textBox}>
          <Text
            style={styles.cardText}
            adjustsFontSizeToFit
            minimumFontScale={MIN_CARD_TEXT / type.card.fontSize}
            numberOfLines={10}
            maxFontSizeMultiplier={1}
          >
            {splitNames(card.text, names).map(({ part, isName }, i) =>
              isName ? (
                <Text key={i} style={[styles.name, { color: nameColor }]}>{part}</Text>
              ) : (
                <Fragment key={i}>{part}</Fragment>
              )
            )}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  rim: { flex: 1, borderRadius: radius.card, padding: 3 },
  face: { flex: 1, borderRadius: radius.card - 3, backgroundColor: color.surface, paddingTop: 24, paddingHorizontal: 24, paddingBottom: 22, gap: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badge: { height: 34, paddingHorizontal: 16, borderRadius: 17, justifyContent: 'center' },
  badgeText: { ...type.badge },
  lasts: { height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: color.chip, justifyContent: 'center' },
  lastsText: { fontFamily: font.semibold, fontSize: 13, color: color.textSoft },
  textBox: { flex: 1, justifyContent: 'center' },
  cardText: { ...type.card, color: color.text, textAlign: 'center' },
  name: { fontFamily: font.black },
});

