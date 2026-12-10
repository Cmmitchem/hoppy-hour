import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { ReactNode, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Papa } from '@/components/papa';
import { PrimaryButton, Screen } from '@/components/ui';
import { color, font, MAX_FONT_SCALE, radius, space } from '@/theme';

/**
 * Beta password lock. On only when the build has EXPO_PUBLIC_BETA_PASSWORD_SHA256
 * (made by `npm run beta-password`). The app keeps the SHA-256 hash, never the password.
 * NOTE: This keeps casual visitors out. It is not strong security: the hash ships in the app code.
 */
const PASSWORD_HASH = (process.env.EXPO_PUBLIC_BETA_PASSWORD_SHA256 ?? '').trim().toLowerCase();
const GATE_ON = /^[0-9a-f]{64}$/.test(PASSWORD_HASH);
/** The phone remembers the hash it unlocked with. A new password locks everyone out again. */
const UNLOCK_KEY = 'hoppy-hour.beta-unlocked';

/** Same rule as scripts/beta-password.js: spaces at the ends removed, lower case. */
const normalize = (input: string) => input.trim().toLowerCase();

export function BetaGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'checking' | 'locked' | 'open'>(GATE_ON ? 'checking' : 'open');

  useEffect(() => {
    if (!GATE_ON) return;
    AsyncStorage.getItem(UNLOCK_KEY)
      .then((saved) => setStatus(saved === PASSWORD_HASH ? 'open' : 'locked'))
      .catch(() => setStatus('locked'));
  }, []);

  if (status === 'open') return <>{children}</>;
  if (status === 'checking') return <Screen />;
  return <PasswordScreen onUnlock={() => setStatus('open')} />;
}

function PasswordScreen({ onUnlock }: { onUnlock: () => void }) {
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (busy || !value.trim()) return;
    setBusy(true);
    const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, normalize(value));
    if (hash === PASSWORD_HASH) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await AsyncStorage.setItem(UNLOCK_KEY, PASSWORD_HASH).catch(() => undefined);
      onUnlock();
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setWrong(true);
    setBusy(false);
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.huge, paddingBottom: insets.bottom + space.xxl }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <Papa pose="home" size={170} />
        <Text maxFontSizeMultiplier={1.2} style={styles.title} accessibilityRole="header">
          <Text style={{ color: color.accent }}>Hoppy</Text> Hour
        </Text>
        <View style={styles.badge}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.badgeText}>PRIVATE BETA</Text>
        </View>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.body}>Enter the password from your invite.</Text>

        <TextInput
          value={value}
          onChangeText={(t) => {
            setValue(t);
            setWrong(false);
          }}
          onSubmitEditing={submit}
          placeholder="Password"
          placeholderTextColor={color.textFaint}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="go"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={[styles.input, wrong && styles.inputWrong]}
          accessibilityLabel="Beta password"
        />
        <Text
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={[styles.error, !wrong && styles.hidden]}
          accessibilityLiveRegion="polite"
          accessibilityElementsHidden={!wrong}
        >
          Wrong password. Papa is not impressed.
        </Text>

        <View style={styles.button}>
          <PrimaryButton label={busy ? 'Checking…' : 'Let me in'} onPress={submit} disabled={!value.trim() || busy} />
        </View>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.footnote}>18+ only. Drink responsibly.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: space.lg, gap: space.md },
  title: { fontFamily: font.black, fontSize: 44, lineHeight: 50, color: color.text, textAlign: 'center' },
  badge: { height: 30, paddingHorizontal: 12, borderRadius: 15, borderWidth: 2, borderColor: color.accent, justifyContent: 'center' },
  badgeText: { fontFamily: font.black, fontSize: 13, letterSpacing: 1.2, color: '#F0ABFC' },
  body: { fontFamily: font.semibold, fontSize: 17, lineHeight: 23, color: color.textMuted, textAlign: 'center', marginTop: space.sm },
  input: {
    alignSelf: 'stretch',
    minHeight: 60,
    borderRadius: radius.input,
    borderWidth: 2,
    borderColor: color.line,
    backgroundColor: color.field,
    paddingHorizontal: space.xl,
    fontFamily: font.bold,
    fontSize: 20,
    color: color.text,
  },
  inputWrong: { borderColor: color.danger },
  error: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: color.danger, textAlign: 'center' },
  hidden: { opacity: 0 },
  button: { alignSelf: 'stretch', marginTop: space.sm },
  footnote: { fontFamily: font.semibold, fontSize: 13, lineHeight: 18, color: color.textFaint, textAlign: 'center', marginTop: space.lg },
});
