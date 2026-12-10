import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ComponentRef, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_PLAYERS } from '@game-core/game-reducer';
import { Icon } from '@/components/icon';
import { IconButton, PressableScale, PrimaryButton, Screen } from '@/components/ui';
import { useGame } from '@/state/game-provider';
import { color, font, MAX_FONT_SCALE, roundColor, space } from '@/theme';
import { Round } from '@game-core/types';

const MIN_PLAYERS = 2;
const MAX_NAME = 20;
const AVATAR = [roundColor[Round.HeatingUp].main, roundColor[Round.Crazy].main, roundColor[Round.WelcomeToHell].main];

/** Shake for an empty or duplicate name: 360 ms of 60 ms linear steps. */
export function useShake() {
  const reduced = useReducedMotion();
  const x = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const shake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    if (reduced) return;
    const step = (v: number) => withTiming(v, { duration: 60, easing: Easing.linear });
    x.set(withSequence(step(-10), step(10), step(-8), step(8), step(-4), step(0)));
  };
  return { style, shake };
}

/** Name check shared by Players and the Add player sheet. */
export function nameError(name: string, existing: { name: string }[]): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Type a name first.';
  if (existing.some((p) => p.name.toLowerCase() === trimmed.toLowerCase()))
    return `${trimmed} is already playing. Try a nickname.`;
  return null;
}

/** 5.2 Players. Source: docs/design/PlayersEmpty, PlayersError, PlayersFull. */
export function Players() {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const { style: shakeStyle, shake } = useShake();

  const count = state.players.length;
  const atMax = count >= MAX_PLAYERS;
  const missing = Math.max(0, MIN_PLAYERS - count);

  function add() {
    const problem = nameError(name, state.players);
    if (problem) {
      setError(problem);
      shake();
      return;
    }
    dispatch({ type: 'ADD_PLAYER', payload: { name: name.trim() } });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setName('');
    setError(null);
    input.current?.focus();
  }

  function start() {
    dispatch({ type: 'START_GAME' });
    router.push('/play');
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <IconButton icon="back" label="Back to home" onPress={() => router.back()} />
        </View>

        <View style={styles.titleRow}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title} accessibilityRole="header">Add Players</Text>
          <View style={styles.counter} accessibilityLabel={`${count} of ${MAX_PLAYERS} players`}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.counterText}>{count}/{MAX_PLAYERS}</Text>
          </View>
        </View>

        <Animated.View style={[styles.inputRow, shakeStyle]}>
          <View style={[styles.field, error && styles.fieldError]}>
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
              maxLength={MAX_NAME}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              accessibilityLabel="Player name"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              style={styles.input}
            />
            <Text style={styles.charCount} maxFontSizeMultiplier={MAX_FONT_SCALE}>{name.length}/{MAX_NAME}</Text>
          </View>
          <PressableScale onPress={add} disabled={atMax} accessibilityLabel="Add player" style={[styles.addButton, (atMax || !name.trim()) && styles.addButtonOff]}>
            <Icon name="plus" size={28} strokeWidth={3} color={atMax || !name.trim() ? color.textFaint : color.onAction} />
          </PressableScale>
        </Animated.View>

        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.hint, error && styles.hintError]} accessibilityLiveRegion="polite">
          {error ?? (atMax ? 'Max players reached.' : 'Up to 20 characters')}
        </Text>

        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} keyboardShouldPersistTaps="handled">
          {count === 0 && (
            <View style={styles.empty}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.emptyTitle}>Add at least 2 players to get started.</Text>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.emptyBody}>Pass the phone around and let everyone type their own name.</Text>
            </View>
          )}
          {state.players.map((p, i) => (
            <Animated.View key={p.id} entering={FadeIn.duration(220)} exiting={FadeOut.duration(180)} layout={LinearTransition.duration(220)} style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: AVATAR[i % 3] }]} accessibilityElementsHidden>
                <Text style={styles.avatarText} maxFontSizeMultiplier={1.2}>{i + 1}</Text>
              </View>
              <Text numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.rowName}>{p.name}</Text>
              <PressableScale onPress={() => dispatch({ type: 'REMOVE_PLAYER', payload: { id: p.id } })} accessibilityLabel={`Remove ${p.name}`} style={styles.remove}>
                <Icon name="close" size={20} color={color.textMuted} />
              </PressableScale>
            </Animated.View>
          ))}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
          <PrimaryButton
            label={missing > 0 ? `Add ${missing} more player${missing === 1 ? '' : 's'} to start` : 'Start Game'}
            disabled={missing > 0}
            onPress={start}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.lg, flexDirection: 'row' },
  titleRow: { marginTop: 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontFamily: font.black, fontSize: 34, lineHeight: 40, color: color.text },
  counter: { height: 34, paddingHorizontal: 14, borderRadius: 17, backgroundColor: color.chip, justifyContent: 'center' },
  counterText: { fontFamily: font.black, fontSize: 16, color: color.textSoft },
  inputRow: { marginTop: 20, paddingHorizontal: space.lg, flexDirection: 'row', gap: 10 },
  field: {
    flex: 1,
    height: 60,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: color.line,
    backgroundColor: color.field,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    gap: 8,
  },
  fieldError: { borderColor: color.danger },
  input: { flex: 1, height: '100%', fontFamily: font.semibold, fontSize: 19, color: color.text },
  charCount: { fontFamily: font.semibold, fontSize: 13, color: color.textFaint },
  addButton: { width: 60, height: 60, borderRadius: 20, backgroundColor: color.action, alignItems: 'center', justifyContent: 'center' },
  addButtonOff: { backgroundColor: color.surface2 },
  hint: { marginTop: 10, paddingHorizontal: 22, fontFamily: font.bold, fontSize: 14, lineHeight: 18, color: color.textMuted },
  hintError: { color: '#FDA4AF' },
  list: { flex: 1, marginTop: 14 },
  listContent: { paddingHorizontal: space.lg, gap: 8, paddingBottom: space.lg },
  empty: { marginTop: 40, alignItems: 'center', gap: 8, paddingHorizontal: 24 },
  emptyTitle: { fontFamily: font.bold, fontSize: 18, lineHeight: 24, color: color.text, textAlign: 'center' },
  emptyBody: { fontFamily: font.semibold, fontSize: 15, lineHeight: 20, color: color.textMuted, textAlign: 'center' },
  row: {
    height: 60,
    borderRadius: 20,
    backgroundColor: color.surface,
    borderWidth: 1.5,
    borderColor: color.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 10,
    paddingRight: 6,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: font.black, fontSize: 17, color: color.bg },
  rowName: { flex: 1, fontFamily: font.bold, fontSize: 18, color: color.text },
  remove: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: space.lg, paddingTop: space.sm },
});
