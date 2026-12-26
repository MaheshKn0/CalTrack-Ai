import { View } from 'react-native';

import { AppText, Card, ProgressBar } from '@/components/common';
import { progressOf } from '@/features/nutrition/engine';
import { makeStyles, useTheme } from '@/theme';
import type { DailyTargets, Nutrients } from '@/types/nutrition';
import { formatInteger } from '@/utils/format';

export interface MacroCardProps {
  totals: Nutrients;
  targets: DailyTargets;
}

const MACROS = [
  { key: 'protein', label: 'Protein' },
  { key: 'carbs', label: 'Carbs' },
  { key: 'fat', label: 'Fat' },
  { key: 'fiber', label: 'Fiber' },
] as const;

/** Bars fill one after another, starting while the calorie ring sweeps. */
const STAGGER_MS = 90;
const FIRST_DELAY_MS = 250;

export function MacroCard({ totals, targets }: MacroCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Card style={styles.card} testID="macro-card">
      {MACROS.map(({ key, label }, index) => {
        const consumed = totals[key];
        const target = targets[key];
        const left = Math.round(target - consumed);
        return (
          <View
            key={key}
            style={styles.row}
            accessible
            accessibilityLabel={`${label}: ${Math.round(consumed)} of ${target} grams`}
          >
            <View style={styles.labels}>
              <AppText variant="subhead" weight="semibold">
                {label}
              </AppText>
              <AppText variant="footnote" color="textSecondary" tabular>
                <AppText variant="footnote" weight="semibold" color={key} tabular>
                  {formatInteger(consumed)}
                </AppText>
                {` / ${formatInteger(target)} g`}
                {left > 0 ? ` · ${left} g left` : ''}
              </AppText>
            </View>
            <ProgressBar
              progress={progressOf(consumed, target)}
              color={colors[key]}
              delay={FIRST_DELAY_MS + index * STAGGER_MS}
            />
          </View>
        );
      })}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.lg },
  row: { gap: t.spacing.xs + 2 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
}));
