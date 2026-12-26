import Flame from 'lucide-react-native/icons/flame';
import { useEffect, useRef } from 'react';
import { Pressable } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
} from 'react-native-reanimated';

import { showAlert } from '@/components/dialog';
import { AppText } from '@/components/common';
import { BRAND_COLORS } from '@/constants/brand-mark';
import { STREAK_RULES } from '@/features/streak/streak';
import { haptics } from '@/services/haptics';
import { makeStyles } from '@/theme';

export interface StreakBadgeProps {
  count: number;
  /** Today's goal reached: the flame is lit. */
  todayDone: boolean;
}

const pct = (ratio: number) => `${Math.round(ratio * 100)}%`;

/**
 * Flame + streak count, styled for the dark Home hero.
 * Pops (with a haptic) the moment today's goal is completed.
 */
export function StreakBadge({ count, todayDone }: StreakBadgeProps) {
  const styles = useStyles();
  const scale = useSharedValue(1);
  const wasDone = useRef(todayDone);

  useEffect(() => {
    if (todayDone && !wasDone.current) {
      scale.set(
        withSequence(
          withSpring(1.3, { damping: 6, stiffness: 300 }),
          withSpring(1, { damping: 10 }),
        ),
      );
      haptics.success();
    }
    wasDone.current = todayDone;
  }, [todayDone, scale]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const explain = () =>
    showAlert(
      count > 0 ? `${count}-day streak` : 'Start a streak',
      `A day counts when you eat ${pct(STREAK_RULES.minCalorieRatio)}–${pct(STREAK_RULES.maxCalorieRatio)} of your calorie target and reach at least ${pct(STREAK_RULES.minProteinRatio)} of your protein target.\n\n${
        todayDone
          ? 'Today is done. Great work! 🔥'
          : 'Hit both today to light the flame and keep your streak going.'
      }`,
      [{ text: todayDone ? 'Nice!' : 'Got it' }],
      { tone: 'brand', icon: Flame },
    );

  return (
    <Pressable
      onPress={explain}
      accessibilityRole="button"
      accessibilityLabel={`${count} day streak. ${todayDone ? "Today's goal completed." : "Today's goal not completed yet."}`}
      accessibilityHint="Shows how the streak works"
      hitSlop={8}
      testID="streak-badge"
    >
      <Animated.View style={[styles.badge, todayDone ? styles.active : styles.idle, popStyle]}>
        <Flame
          size={18}
          color={todayDone ? BRAND_COLORS.flameOrange : '#9FB3A9'}
          fill={todayDone ? BRAND_COLORS.flameAmber : 'transparent'}
          strokeWidth={2.2}
        />
        <AppText
          variant="callout"
          weight="bold"
          tabular
          style={{ color: todayDone ? BRAND_COLORS.flameAmber : '#D5E0DA' }}
        >
          {count}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.xs,
    paddingHorizontal: t.spacing.md,
    height: 36,
    borderRadius: t.radius.pill,
    borderWidth: 1,
  },
  active: { backgroundColor: 'rgba(255, 90, 18, 0.18)', borderColor: 'rgba(255, 154, 26, 0.45)' },
  idle: { backgroundColor: 'rgba(255, 255, 255, 0.08)', borderColor: 'rgba(255, 255, 255, 0.14)' },
}));
