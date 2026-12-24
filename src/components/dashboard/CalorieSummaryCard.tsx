import { View } from 'react-native';

import { ProgressRing } from '@/components/charts/ProgressRing';
import { AppText, Card } from '@/components/common';
import { progressOf } from '@/features/nutrition/engine';
import { makeStyles, useTheme } from '@/theme';
import { formatInteger } from '@/utils/format';

export interface CalorieSummaryCardProps {
  consumed: number;
  target: number;
  /** Estimated calories burned from steps (shown separately, never added). */
  burned: number;
}

export function CalorieSummaryCard({ consumed, target, burned }: CalorieSummaryCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const progress = progressOf(consumed, target);
  const remaining = Math.round(target - consumed);
  const over = remaining < 0;

  return (
    <Card style={styles.card} testID="calorie-summary">
      <ProgressRing
        progress={progress}
        size={132}
        strokeWidth={13}
        color={over ? colors.danger : colors.calories}
        accessibilityLabel={`${Math.round(progress * 100)} percent of daily calories`}
      >
        <AppText variant="title2" tabular>
          {Math.round(progress * 100)}%
        </AppText>
        <AppText variant="caption" color="textSecondary">
          of target
        </AppText>
      </ProgressRing>

      <View style={styles.info}>
        <AppText variant="overline" color="textSecondary">
          {over ? 'Over target' : 'Remaining'}
        </AppText>
        <AppText variant="metric" color={over ? 'danger' : 'text'} testID="calories-remaining">
          {formatInteger(Math.abs(remaining))}
        </AppText>
        <AppText variant="subhead" color="textSecondary" tabular testID="calories-consumed">
          {formatInteger(consumed)} / {formatInteger(target)} kcal
        </AppText>
        <View style={styles.burned}>
          <AppText variant="caption" color="steps">
            ~{formatInteger(burned)} kcal burned (est.)
          </AppText>
          <AppText variant="caption" color="textTertiary">
            Not added to your food allowance
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xl },
  info: { flex: 1, gap: t.spacing.xxs },
  burned: { marginTop: t.spacing.sm, gap: 1 },
}));
