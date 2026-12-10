import { ReactNode, useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import { color, font, MAX_FONT_SCALE } from '@/theme';
import { Icon, IconName } from './icon';

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

/** Reanimated CSS transition styles live outside StyleSheet.create (it does not type them). */
const pressStyle = {
  transform: [{ scale: 1 }],
  transitionProperty: 'transform',
  transitionDuration: '120ms',
  transitionTimingFunction: EASE_OUT,
} as const;
const pressedStyle = { transform: [{ scale: 0.97 }] } as const;

/**
 * Press feedback for every button: scale 0.97 in 120 ms on press-in.
 * (expo-animation "press feedback" recipe; a CSS transition, no shared value.)
 */
export function PressableScale({
  onPress,
  disabled,
  style,
  containerStyle,
  children,
  accessibilityLabel,
  accessibilityHint,
}: {
  onPress?: () => void;
  disabled?: boolean;
  /** Style of the visible button (it scales on press). */
  style?: StyleProp<ViewStyle>;
  /** Style of the touch area around it. Use for layout in a row, e.g. { flex: 1 }. */
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={8}
      pressRetentionOffset={16}
      style={containerStyle}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Animated.View style={[pressStyle, pressed && !disabled && pressedStyle, style]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Round 48-pt icon button with a line border (back, end game, reshuffle). */
export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={styles.iconButton}>
      <Icon name={icon} color={color.text} />
    </PressableScale>
  );
}

/** Full-width primary button: frog green, min height 60. */
export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <PressableScale onPress={onPress} disabled={disabled} accessibilityLabel={label} style={[styles.primary, disabled && styles.primaryDisabled]}>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.primaryText, disabled && styles.primaryTextDisabled]}>
        {label}
      </Text>
    </PressableScale>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityLabel={label} style={styles.secondary}>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.secondaryText}>{label}</Text>
    </PressableScale>
  );
}

/** The soft brand glow and two sparkles behind Home, Card and Game over. Decorative. Home draws its own sparkles. */
export function GlowBackground({
  cx = '50%',
  cy = 226,
  r = 150,
  opacity = 0.2,
  sparkles = true,
}: {
  cx?: number | string;
  cy?: number;
  r?: number;
  opacity?: number;
  sparkles?: boolean;
}) {
  return (
    // width/height 100 %: on the web an Svg without them is only 150 px tall, which cut the glow in half.
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={color.brandFrom} />
          <Stop offset="1" stopColor={color.brandTo} />
        </LinearGradient>
      </Defs>
      <Circle cx={cx} cy={cy} r={r} fill="url(#glow)" opacity={opacity} />
      {sparkles && (
        <G fill="#F472B6" opacity={0.55}>
          <Path d="M59 136 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
          <Path d="M338 281 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
        </G>
      )}
    </Svg>
  );
}

/** Screen root: background color, full size. */
export function Screen({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: color.line,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    minHeight: 60,
    borderRadius: 30,
    backgroundColor: color.action,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryDisabled: { backgroundColor: color.surface2 },
  primaryText: { fontFamily: font.black, fontSize: 20, lineHeight: 24, color: color.onAction },
  primaryTextDisabled: { color: color.textFaint },
  secondary: {
    minHeight: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: color.line,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  secondaryText: { fontFamily: font.black, fontSize: 20, lineHeight: 24, color: color.text },
});
