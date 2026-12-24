import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { makeStyles } from '@/theme';

export interface ProgressBarProps {
  /** 0..1; clamped for display. */
  progress: number;
  color: string;
  height?: number;
}

export function ProgressBar({ progress, color, height = 8 }: ProgressBarProps) {
  const styles = useStyles();
  const value = useSharedValue(0);

  useEffect(() => {
    value.set(withTiming(Math.min(Math.max(progress, 0), 1), { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, [progress, value]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));

  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.fill, { backgroundColor: color, borderRadius: height / 2 }, fillStyle]} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  track: { backgroundColor: t.colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%' },
}));
