import * as Haptics from 'expo-haptics';
import { ReactNode, useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from './icon';
import { PressableScale } from './ui';
import { color, font, MAX_FONT_SCALE, radius } from '@/theme';

const EASE_CLOSE = Easing.bezier(0.32, 0.72, 0, 1);

/** Where a flick would come to rest (Apple's exponential decay). */
function project(velocity: number, rate = 0.998) {
  'worklet';
  return ((velocity / 1000) * rate) / (1 - rate);
}

/**
 * The design's bottom sheet (DesignSystem "Bottom sheet"):
 * scrim 74 % · radius 32 top · grabber 40×5 · padding 20 + safe area ·
 * header row with close · max height 85 %, then the list scrolls ·
 * closes by ×, scrim tap or swipe down · sits above the keyboard.
 * It lives inside the card screen, so the card underneath never advances.
 */
export function BottomSheet({
  title,
  count,
  onClose,
  children,
}: {
  title: string;
  count?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const keyboard = useReanimatedKeyboardAnimation(); // height: 0 → −keyboardHeight
  const y = useSharedValue(screenH); // 0 = open, screenH = off screen
  const start = useSharedValue(0);

  useEffect(() => {
    Haptics.selectionAsync();
    y.set(reduced ? withTiming(0, { duration: 150 }) : withSpring(0, { duration: 300, dampingRatio: 0.85 }));
  }, [reduced, y]);

  const close = () => {
    y.set(withTiming(screenH, { duration: reduced ? 150 : 220, easing: EASE_CLOSE }, (done) => {
      if (done) scheduleOnRN(onClose);
    }));
  };

  // Drag down on the grabber or header. A flick is enough to close.
  const pan = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: () => {
      start.set(y.get());
    },
    onUpdate: (e) => {
      y.set(Math.max(0, start.get() + e.translationY));
    },
    onDeactivate: (e) => {
      if (y.get() + project(e.velocityY) > 160) {
        y.set(withTiming(screenH, { duration: 220, easing: EASE_CLOSE }, (done) => {
          if (done) scheduleOnRN(onClose);
        }));
      } else {
        y.set(withSpring(0, { duration: 300, dampingRatio: 0.8, velocity: e.velocityY }));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() + keyboard.height.get() }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, screenH * 0.5], [1, 0], Extrapolation.CLAMP),
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[styles.sheet, { maxHeight: screenH * 0.85, paddingBottom: insets.bottom + 20 }, sheetStyle]}
      >
        <GestureDetector gesture={pan}>
          <View>
            <View style={styles.grabber} accessibilityElementsHidden />
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title} accessibilityRole="header">{title}</Text>
                {count !== undefined && count > 0 && (
                  <View style={styles.count}>
                    <Text maxFontSizeMultiplier={1.2} style={styles.countText}>{count}</Text>
                  </View>
                )}
              </View>
              <PressableScale onPress={close} accessibilityLabel="Close" style={styles.close}>
                <Icon name="close" size={20} color={color.text} />
              </PressableScale>
            </View>
          </View>
        </GestureDetector>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: color.scrim },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: color.surface,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderTopWidth: 1.5,
    borderColor: color.line,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#4A3D5E' },
  header: { marginTop: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flexShrink: 1, fontFamily: font.black, fontSize: 24, lineHeight: 30, color: color.text },
  count: { minWidth: 28, height: 28, paddingHorizontal: 8, borderRadius: 14, backgroundColor: color.badge, alignItems: 'center', justifyContent: 'center' },
  countText: { fontFamily: font.black, fontSize: 15, color: color.onBadge },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.surface2, alignItems: 'center', justifyContent: 'center' },
});
