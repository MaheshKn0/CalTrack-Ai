import type { LucideIcon } from 'lucide-react-native';
import Droplet from 'lucide-react-native/icons/droplet';
import Flame from 'lucide-react-native/icons/flame';
import Footprints from 'lucide-react-native/icons/footprints';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Scale from 'lucide-react-native/icons/scale';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Card, IconBadge, type IconBadgeProps, ProgressBar } from '@/components/common';
import { progressOf } from '@/features/nutrition/engine';
import { haptics } from '@/services/haptics';
import { makeStyles, useTheme } from '@/theme';
import { formatCompact, formatDecimal, formatInteger } from '@/utils/format';

export interface ActivityCardProps {
  steps: number;
  stepsGoal: number;
  /** e.g. "Health Connect · 10:42" or "Tap to edit". */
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

export function ActivityCard({
  steps,
  stepsGoal,
  stepsCaption,
  burned,
  waterMl,
  waterGoalMl,
  weightKg,
  weightChangeKg,
  onEditSteps,
  onChangeWater,
  onOpenWeight,
}: ActivityCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();

  return (
    <Card style={styles.card} testID="activity-card">
      <View style={styles.grid}>
        <Tile
          icon={Footprints}
          tone="steps"
          label="Steps"
          value={formatInteger(steps)}
          caption={`Goal ${formatCompact(stepsGoal)} · ${stepsCaption}`}
          onPress={onEditSteps}
          testID="activity-steps"
        >
          <ProgressBar progress={progressOf(steps, stepsGoal)} color={colors.steps} height={6} />
        </Tile>
        <Tile
          icon={Flame}
          tone="calories"
          label="Burned (est.)"
          value={`${formatInteger(burned)} kcal`}
          caption="From steps, approximate"
        />
        <Tile
          icon={Droplet}
          tone="water"
          label="Water"
          value={`${formatDecimal(waterMl / 1000)} L`}
          caption={`Goal ${formatDecimal(waterGoalMl / 1000)} L`}
          testID="activity-water"
        >
          <View style={styles.waterRow}>
            <RoundButton
              icon={Minus}
              label="Remove a glass of water"
              onPress={() => onChangeWater(-GLASS_ML)}
              disabled={waterMl <= 0}
            />
            <View style={styles.flex}>
              <ProgressBar
                progress={progressOf(waterMl, waterGoalMl)}
                color={colors.water}
                height={6}
              />
            </View>
            <RoundButton
              icon={Plus}
              label="Add a glass of water (250 ml)"
              onPress={() => onChangeWater(GLASS_ML)}
            />
          </View>
        </Tile>
        <Tile
          icon={Scale}
          tone="primary"
          label="Weight"
          value={`${formatDecimal(weightKg)} kg`}
          caption={
            weightChangeKg == null
              ? 'Tap to log weight'
              : `${weightChangeKg > 0 ? '+' : ''}${formatDecimal(weightChangeKg)} kg since first log`
          }
          onPress={onOpenWeight}
          testID="activity-weight"
        />
      </View>
    </Card>
  );
}

interface TileProps {
  icon: LucideIcon;
  tone: IconBadgeProps['tone'];
  label: string;
  value: string;
  caption: string;
  onPress?: () => void;
  children?: ReactNode;
  testID?: string;
}

function Tile({ icon, tone, label, value, caption, onPress, children, testID }: TileProps) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${label} ${value}. ${caption}`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.tileHeader}>
        <IconBadge icon={icon} tone={tone} size={30} />
        <AppText variant="footnote" color="textSecondary">
          {label}
        </AppText>
      </View>
      <AppText variant="title3" tabular>
        {value}
      </AppText>
      <AppText variant="caption" color="textTertiary" numberOfLines={1}>
        {caption}
      </AppText>
      {children}
    </Pressable>
  );
}

function RoundButton({
  icon: Icon,
  label,
  onPress,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={8}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={[styles.round, disabled && styles.disabled]}
    >
      <Icon size={14} color={colors.water} strokeWidth={2.75} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  card: { padding: t.spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: t.spacing.md,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted,
    gap: t.spacing.xs,
  },
  pressed: { opacity: 0.7 },
  tileHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  waterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    marginTop: t.spacing.xxs,
  },
  round: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  flex: { flex: 1 },
}));
