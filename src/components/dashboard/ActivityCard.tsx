import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Droplet from 'lucide-react-native/icons/droplet';
import Flame from 'lucide-react-native/icons/flame';
import Footprints from 'lucide-react-native/icons/footprints';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Scale from 'lucide-react-native/icons/scale';
import TrendingDown from 'lucide-react-native/icons/trending-down';
import TrendingUp from 'lucide-react-native/icons/trending-up';
import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { ProgressRing } from '@/components/charts/ProgressRing';
import { AnimatedNumber, AppText, PressableScale } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { progressOf } from '@/features/nutrition/engine';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles, useTheme } from '@/theme';
import { formatCompact, formatDecimal, formatInteger } from '@/utils/format';

export interface ActivityCardProps {
  steps: number;
  stepsGoal: number;
  /** e.g. "synced 10:42" or "tap to edit". */
  stepsCaption: string;
  burned: number;
  waterMl: number;
  waterGoalMl: number;
  weightKg: number;
  weightChangeKg: number | null;
  onEditSteps: () => void;
  onChangeWater: (deltaMl: number) => void;
  onOpenWeight: () => void;
}

const GLASS_ML = 250;
const MAX_GLASSES = 12;

/** Steps (dark brand card with a ring), then water and weight tiles. */
export function ActivityCard(props: ActivityCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.container} testID="activity-card">
      <StepsCard {...props} />
      <View style={styles.row}>
        <WaterTile {...props} />
        <WeightTile {...props} />
      </View>
    </View>
  );
}

function StepsCard({ steps, stepsGoal, stepsCaption, burned, onEditSteps }: ActivityCardProps) {
  const styles = useStyles();
  const progress = progressOf(steps, stepsGoal);
  // Sized in pixels: SVG percentages would skip the card's padding at the edges.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((prev) =>
      prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1 ? prev : { width, height },
    );
  };
  return (
    <PressableScale
      onPress={onEditSteps}
      activeScale={0.98}
      accessibilityRole="button"
      accessibilityLabel={`Steps ${formatInteger(steps)} of ${formatInteger(stepsGoal)}. About ${formatInteger(burned)} calories burned, estimated. ${stepsCaption}`}
      style={styles.steps}
      onLayout={onLayout}
      testID="activity-steps"
    >
      {size ? (
        <Svg width={size.width} height={size.height} style={styles.stepsBackground} pointerEvents="none">
          <Defs>
            <RadialGradient
              id="stepsGlow"
              gradientUnits="userSpaceOnUse"
              cx={0}
              cy={0}
              r={Math.max(size.width, size.height) * 1.1}
            >
              <Stop offset="0" stopColor={C.tileHighlight} />
              <Stop offset="0.75" stopColor={C.ink} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={size.width} height={size.height} fill="url(#stepsGlow)" />
        </Svg>
      ) : null}

      <ProgressRing
        progress={progress}
        size={76}
        strokeWidth={9}
        color={C.green}
        colorEnd={C.lime}
        trackColor="rgba(255, 255, 255, 0.10)"
        delay={200}
      >
        <Footprints size={24} color={C.lime} strokeWidth={2.2} />
      </ProgressRing>

      <View style={styles.stepsInfo}>
        <Text style={styles.stepsLabel}>STEPS</Text>
        <AnimatedNumber value={steps} style={styles.stepsValue} />
        <Text style={styles.stepsCaption} numberOfLines={1}>
          Goal {formatCompact(stepsGoal)} · {stepsCaption}
        </Text>
      </View>

      <View style={styles.burned}>
        <Flame size={16} color={C.lime} />
        <Text style={styles.burnedValue}>~{formatInteger(burned)}</Text>
        <Text style={styles.burnedUnit}>kcal est.</Text>
      </View>
    </PressableScale>
  );
}

function WaterTile({ waterMl, waterGoalMl, onChangeWater }: ActivityCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const glasses = Math.min(MAX_GLASSES, Math.max(1, Math.round(waterGoalMl / GLASS_ML)));
  const filled = Math.min(glasses, Math.floor(waterMl / GLASS_ML));

  return (
    <View style={styles.tile} testID="activity-water" accessible={false}>
      <View style={styles.tileHeader}>
        <View style={[styles.tileIcon, { backgroundColor: 'rgba(2, 132, 199, 0.12)' }]}>
          <Droplet size={16} color={colors.water} strokeWidth={2.4} />
        </View>
        <AppText variant="footnote" color="textSecondary">
          Water
        </AppText>
      </View>
      <AppText
        variant="title3"
        tabular
        accessibilityLabel={`Water ${formatDecimal(waterMl / 1000)} of ${formatDecimal(waterGoalMl / 1000)} litres`}
      >
        {formatDecimal(waterMl / 1000)}
        <AppText variant="footnote" color="textSecondary">
          {` / ${formatDecimal(waterGoalMl / 1000)} L`}
        </AppText>
      </AppText>

      <View style={styles.glasses} importantForAccessibility="no-hide-descendants">
        {Array.from({ length: glasses }, (_, i) => (
          <View key={i} style={[styles.glass, i < filled && styles.glassFilled]} />
        ))}
      </View>

      <View style={styles.waterActions}>
        <Pressable
          onPress={() => {
            haptics.tap();
            onChangeWater(-GLASS_ML);
          }}
          disabled={waterMl <= 0}
          accessibilityRole="button"
          accessibilityLabel="Remove a glass of water"
          hitSlop={8}
          style={[styles.roundMuted, waterMl <= 0 && styles.disabled]}
        >
          <Minus size={16} color={colors.text} strokeWidth={2.6} />
        </Pressable>
        <PressableScale
          onPress={() => {
            haptics.tap();
            onChangeWater(GLASS_ML);
          }}
          accessibilityRole="button"
          accessibilityLabel="Add a glass of water, 250 millilitres"
          activeScale={0.9}
          hitSlop={8}
          style={styles.roundLime}
        >
          <Plus size={16} color={C.ink} strokeWidth={2.8} />
          <Text style={styles.roundLimeText}>250 ml</Text>
        </PressableScale>
      </View>
    </View>
  );
}

function WeightTile({ weightKg, weightChangeKg, onOpenWeight }: ActivityCardProps) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const down = weightChangeKg != null && weightChangeKg < 0;
  const up = weightChangeKg != null && weightChangeKg > 0;
  const changeColor = down ? (scheme === 'dark' ? C.lime : C.wordmarkAccent) : colors.warning;

  return (
    <Pressable
      onPress={onOpenWeight}
      accessibilityRole="button"
      accessibilityLabel={`Weight ${formatDecimal(weightKg)} kilograms${weightChangeKg != null ? `, ${weightChangeKg > 0 ? 'up' : 'down'} ${formatDecimal(Math.abs(weightChangeKg))} since first log` : ''}. Opens weight log.`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
      testID="activity-weight"
    >
      <View style={styles.tileHeader}>
        <View style={[styles.tileIcon, { backgroundColor: 'rgba(20, 184, 106, 0.14)' }]}>
          <Scale size={16} color={C.green} strokeWidth={2.4} />
        </View>
        <AppText variant="footnote" color="textSecondary" style={styles.flex}>
          Weight
        </AppText>
        <ChevronRight size={16} color={colors.textTertiary} />
      </View>
      <AppText variant="title3" tabular>
        {formatDecimal(weightKg)}
        <AppText variant="footnote" color="textSecondary">
          {' kg'}
        </AppText>
      </AppText>

      {weightChangeKg == null ? (
        <AppText variant="caption" color="textTertiary">
          Tap to log your weight
        </AppText>
      ) : (
        <View
          style={[
            styles.changePill,
            { backgroundColor: down ? 'rgba(20, 184, 106, 0.12)' : 'rgba(217, 119, 6, 0.12)' },
          ]}
        >
          {down ? (
            <TrendingDown size={14} color={changeColor} />
          ) : up ? (
            <TrendingUp size={14} color={changeColor} />
          ) : null}
          <AppText variant="caption" weight="semibold" tabular style={{ color: changeColor }}>
            {weightChangeKg > 0 ? '+' : ''}
            {formatDecimal(weightChangeKg)} kg
          </AppText>
        </View>
      )}
      <AppText variant="caption" color="textTertiary">
        since first log
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  container: { gap: t.spacing.md },
  row: { flexDirection: 'row', gap: t.spacing.md },
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.35 },

  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.lg,
    padding: t.spacing.lg,
    borderRadius: t.radius.xl,
    overflow: 'hidden',
    backgroundColor: C.ink,
  },
  stepsBackground: { position: 'absolute', top: 0, left: 0 },
  stepsInfo: { flex: 1, gap: 2 },
  stepsLabel: { fontFamily, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, color: '#9FB3A9' },
  stepsValue: {
    fontFamily,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.6,
    color: '#FFFFFF',
  },
  stepsCaption: { fontFamily, fontSize: 12, color: '#9FB3A9' },
  burned: {
    alignItems: 'center',
    paddingHorizontal: t.spacing.md,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.md,
    backgroundColor: 'rgba(198, 244, 50, 0.10)',
    gap: 2,
  },
  burnedValue: {
    fontFamily,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  burnedUnit: { fontFamily, fontSize: 10, color: '#9FB3A9' },

  tile: {
    flex: 1,
    gap: t.spacing.sm,
    padding: t.spacing.lg,
    borderRadius: t.radius.xl,
    backgroundColor: t.colors.surface,
    borderWidth: t.scheme === 'dark' ? 1 : 0,
    borderColor: t.colors.border,
    boxShadow: t.shadows.card,
  },
  tileHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  tileIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  glasses: { flexDirection: 'row', gap: 3 },
  glass: { flex: 1, height: 8, borderRadius: 4, backgroundColor: t.colors.surfaceMuted },
  glassFilled: { backgroundColor: C.green },
  waterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    marginTop: t.spacing.xxs,
  },
  roundMuted: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: t.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundLime: {
    flex: 1,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.lime,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  roundLimeText: { fontFamily, fontSize: 12, fontWeight: '700', color: C.ink },

  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: t.spacing.sm,
    paddingVertical: 2,
    borderRadius: t.radius.pill,
  },
}));
