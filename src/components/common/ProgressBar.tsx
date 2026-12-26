import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';

import { makeStyles } from '@/theme';

export interface ProgressBarProps {
  /** 0..1; clamped for display. */
  progress: number;
  color: string;
  height?: number;
  /** Track colour (defaults to the theme muted surface). */
  trackColor?: string;
  /** Delay before filling, in ms (for staggered bars). */
  delay?: number;
}

export function ProgressBar({ progress, color, height = 8, delay = 0, trackColor }: ProgressBarProps) {
  const styles = useStyles();
  const value = useSharedValue(0);
  const target = Math.min(Math.max(progress, 0), 1);

  useEffect(() => {
    value.set(
      withDelay(delay, withTiming(target, { duration: 700, easing: Easing.out(Easing.cubic) })),
    );
  }, [target, delay, value]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));

  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2 }, trackColor ? { backgroundColor: trackColor } : null]}
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={[styles.fill, { backgroundColor: color, borderRadius: height / 2 }, fillStyle]}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  track: { backgroundColor: t.colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%' },
}));
