import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ON_DARK } from '@/components/brand/HeroPanel';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { KCAL_PER_GRAM } from '@/features/nutrition/engine';
import { fontFamily, makeStyles } from '@/theme';
import type { Nutrients } from '@/types/nutrition';

const SEGMENTS = [
  { key: 'protein', label: 'Protein', color: C.green },
  { key: 'carbs', label: 'Carbs', color: C.lime },
  { key: 'fat', label: 'Fat', color: '#FFC233' },
] as const;

/** Where the calories came from: protein, carbs and fat as shares of the total. */
export function MacroSplitBar({ totals, variant = 'dark' }: { totals: Nutrients; variant?: 'dark' | 'light' }) {
  const styles = useStyles();
  const light = variant === 'light';
  const kcal = {
    protein: totals.protein * KCAL_PER_GRAM.protein,
    carbs: totals.carbs * KCAL_PER_GRAM.carbs,
    fat: totals.fat * KCAL_PER_GRAM.fat,
  };
  const sum = kcal.protein + kcal.carbs + kcal.fat;
  const shares = SEGMENTS.map((s) => (sum > 0 ? kcal[s.key] / sum : 0));

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={
        sum > 0
          ? `Calorie split: ${SEGMENTS.map((s, i) => `${s.label} ${Math.round((shares[i] ?? 0) * 100)} percent`).join(', ')}`
          : 'No calories logged yet'
      }
    >
      <View style={[styles.bar, light && styles.barLight]}>
        {SEGMENTS.map((s, i) => (
          <Segment key={s.key} share={shares[i] ?? 0} color={s.color} delay={i * 80} />
        ))}
      </View>
      <View style={styles.legend} importantForAccessibility="no-hide-descendants">
        {SEGMENTS.map((s, i) => (
          <View key={s.key} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: s.color }]} />
            <Text style={[styles.legendText, light && styles.legendTextLight]} maxFontSizeMultiplier={1.2}>
              {s.label} <Text style={[styles.legendValue, light && styles.legendValueLight]}>{Math.round((shares[i] ?? 0) * 100)}%</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Segment({ share, color, delay }: { share: number; color: string; delay: number }) {
  const value = useSharedValue(0);
  useEffect(() => {
    const timer = setTimeout(() => value.set(withTiming(share, { duration: 650, easing: Easing.out(Easing.cubic) })), delay);
    return () => clearTimeout(timer);
  }, [share, delay, value]);
  const style = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));
  return <Animated.View style={[{ height: '100%', backgroundColor: color }, style]} />;
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.sm },
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    gap: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  legend: { flexDirection: 'row', gap: t.spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
  swatch: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily, fontSize: 12, color: ON_DARK.secondary },
  legendValue: { fontWeight: '700', color: ON_DARK.primary },
  barLight: { backgroundColor: t.colors.surfaceMuted, height: 12, borderRadius: 6 },
  legendTextLight: { color: t.colors.textSecondary },
  legendValueLight: { color: t.colors.text },
}));
