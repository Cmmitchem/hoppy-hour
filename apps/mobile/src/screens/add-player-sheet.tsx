import * as Haptics from 'expo-haptics';
import { ComponentRef, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { MAX_PLAYERS } from '@game-core/game-reducer';
import { BottomSheet } from '@/components/bottom-sheet';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { useGame } from '@/state/game-provider';
import { color, font, MAX_FONT_SCALE } from '@/theme';
import { nameError, useShake } from './players';

/** 5.5 Add a player mid-game. They show up in the next cards (fair name rotation). */
export function AddPlayerSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [name, setName] = useState('');
  const [added, setAdded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const { style: shakeStyle, shake } = useShake();
  const atMax = state.players.length >= MAX_PLAYERS;

  function add() {
    const problem = nameError(name, state.players);
    if (problem || atMax) {
      setError(problem);
      setAdded(null);
      shake();
      return;
    }
    const trimmed = name.trim();
    dispatch({ type: 'ADD_PLAYER', payload: { name: trimmed } });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAdded(trimmed);
    setError(null);
    setName('');
    input.current?.focus();
  }

  const status = error ?? (atMax ? 'Max players reached.' : added ? `${added} is in! They'll show up in the next cards.` : null);

  return (
    <BottomSheet title="Add a player" onClose={onClose}>
      <View style={styles.body}>
      <Animated.View style={[styles.inputRow, shakeStyle]}>
        <View style={[styles.field, error && styles.fieldError, atMax && styles.fieldOff]}>
          <TextInput
            ref={input}
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError(null);
            }}
            onSubmitEditing={add}
            submitBehavior="submit"
            placeholder={atMax ? 'Max players reached' : 'Enter a name…'}
            placeholderTextColor={color.textFaint}
            editable={!atMax}
            autoFocus={!atMax}
            maxLength={20}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            accessibilityLabel="Player name"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={styles.input}
          />
        </View>
        <PressableScale onPress={add} disabled={atMax} accessibilityLabel="Add player" style={[styles.addButton, (atMax || !name.trim()) && styles.addButtonOff]}>
          <Icon name="plus" size={28} strokeWidth={3} color={atMax || !name.trim() ? color.textFaint : color.onAction} />
        </PressableScale>
      </Animated.View>

      {status && (
        <Text
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={[styles.status, error ? styles.statusError : atMax ? styles.statusMuted : null]}
          accessibilityLiveRegion="polite"
        >
          {status}
        </Text>
      )}

      <View style={styles.playersHead}>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.playersLabel}>PLAYERS</Text>
        <View style={styles.counter}><Text maxFontSizeMultiplier={1.2} style={styles.counterText}>{state.players.length}/{MAX_PLAYERS}</Text></View>
      </View>
      <View style={styles.chips}>
        {state.players.map((p) => (
          <View key={p.id} style={[styles.chip, p.name === added && styles.chipNew]}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.chipText}>{p.name}</Text>
          </View>
        ))}
      </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  inputRow: { flexDirection: 'row', gap: 10 },
  field: { flex: 1, height: 60, borderRadius: 20, borderWidth: 2, borderColor: color.accent, backgroundColor: color.bg, paddingHorizontal: 18, justifyContent: 'center' },
  fieldError: { borderColor: color.danger },
  fieldOff: { borderColor: color.line, opacity: 0.6 },
  input: { fontFamily: font.semibold, fontSize: 19, color: color.text, height: '100%' },
  addButton: { width: 60, height: 60, borderRadius: 20, backgroundColor: color.action, alignItems: 'center', justifyContent: 'center' },
  addButtonOff: { backgroundColor: color.surface2 },
  status: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: color.action },
  statusError: { color: '#FDA4AF' },
  statusMuted: { color: color.textMuted },
  playersHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  playersLabel: { fontFamily: font.black, fontSize: 15, letterSpacing: 0.9, color: color.textMuted },
  counter: { height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: color.chip, justifyContent: 'center' },
  counterText: { fontFamily: font.black, fontSize: 14, color: color.textSoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: color.surface2, borderWidth: 1.5, borderColor: color.line, justifyContent: 'center' },
  chipNew: { borderWidth: 2, borderColor: color.action },
  chipText: { fontFamily: font.bold, fontSize: 15, color: color.text },
});
