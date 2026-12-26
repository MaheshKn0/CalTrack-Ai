import { useEffect } from 'react';
import {
    type StyleProp,
    StyleSheet,
    TextInput,
    type TextInputProps,
    type TextStyle,
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/** "1250" -> "1,250", "60.25" (1 decimal) -> "60.3". Safe to run on the UI thread. */
function formatNumber(value: number, decimals: number): string {
  'worklet';
  const fixed = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
  const parts = fixed.split('.');
  const grouped = (parts[0] ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts[1] ? `${grouped}.${parts[1]}` : grouped;
}

export interface AnimatedNumberProps {
  value: number;
  style?: StyleProp<TextStyle>;
  suffix?: string;
  /** Digits after the decimal point (e.g. 1 for weight). */
  decimals?: number;
  duration?: number;
}

/**
 * Counts up to `value`. The digits are updated on the UI thread through a
 * read-only TextInput, so no React re-render happens per frame.
 */
export function AnimatedNumber({
  value,
  style,
  suffix = '',
  decimals = 0,
  duration = 900,
}: AnimatedNumberProps) {
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.set(withTiming(value, { duration, easing: Easing.out(Easing.cubic) }));
  }, [value, duration, shown]);

  const animatedProps = useAnimatedProps(
    () =>
      ({ text: `${formatNumber(shown.get(), decimals)}${suffix}` }) as unknown as TextInputProps,
  );

  return (
    <AnimatedTextInput
      editable={false}
      underlineColorAndroid="transparent"
      defaultValue={`${formatNumber(value, decimals)}${suffix}`}
      animatedProps={animatedProps}
      style={[styles.reset, style]}
      importantForAccessibility="no"
      accessibilityElementsHidden
      caretHidden
      contextMenuHidden
      pointerEvents="none"
    />
  );
}

const styles = StyleSheet.create({
  reset: { padding: 0, margin: 0, includeFontPadding: false, fontVariant: ['tabular-nums'] },
});
