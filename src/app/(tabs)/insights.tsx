import { useRouter } from 'expo-router';
import ChartColumnBig from 'lucide-react-native/icons/chart-column-big';
import Scale from 'lucide-react-native/icons/scale';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Target from 'lucide-react-native/icons/target';
import { useState } from 'react';
import { View } from 'react-native';

import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import {
    AppText,
    Button,
    Card,
    EmptyState,
    ListRow,
    Screen,
    SegmentedControl,
    Skeleton,
} from '@/components/common';
import { useWeights } from '@/features/activity/queries';
import { useRangeSummary } from '@/features/analytics/use-range-summary';
import { progressOf } from '@/features/nutrition/engine';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { makeStyles, useTheme } from '@/theme';
import { formatShortDate, formatWeekday, fromDateKey } from '@/utils/date';
import { formatDecimal, formatInteger } from '@/utils/format';

const RANGES = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
] as const;

export default function InsightsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const [range, setRange] = useState<'7' | '30'>('7');
  const days = Number(range);
  const summary = useRangeSummary(days);
  const weights = useWeights();
  const resolved = useDailyTargets();

  const weightPoints = [...(weights.data ?? [])].reverse().slice(-30);
  const first = weightPoints[0];
  const last = weightPoints[weightPoints.length - 1];

  return (
    <Screen title="Insights" subtitle="Trends" testID="insights-screen">
      <SegmentedControl
        accessibilityLabel="Range"
        options={RANGES}
        value={range}
        onChange={setRange}
      />

      {!summary.data || !resolved ? (
        <Card style={styles.card}>
          <Skeleton height={20} width="40%" />
          <Skeleton height={160} />
        </Card>
      ) : summary.data.loggedDays === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={ChartColumnBig}
            title="No food logged yet"
            description="Log meals for a few days to see calorie and protein trends here."
            action={{ label: 'Log food', onPress: () => router.push('/food/search') }}
          />
        </Card>
      ) : (
        <>
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText variant="title3">Calories</AppText>
              <AppText variant="footnote" color="textSecondary">
                Dashed line = target {formatInteger(resolved.targets.calories)} kcal
              </AppText>
            </View>
            <BarChart
              accessibilityLabel="Calories per day"
              data={summary.data.days.map((d) => ({
                key: d.date,
                label: days <= 7 ? formatWeekday(fromDateKey(d.date)) : '',
                value: d.totals.calories,
              }))}
              target={resolved.targets.calories}
              color={colors.calories}
              formatValue={(v) => `${formatInteger(v)} kcal`}
            />
          </Card>

          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <AppText variant="title3">Protein</AppText>
              <AppText variant="footnote" color="textSecondary">
                Target {resolved.targets.protein} g
              </AppText>
            </View>
            <BarChart
              accessibilityLabel="Protein per day"
              data={summary.data.days.map((d) => ({
                key: d.date,
                label: days <= 7 ? formatWeekday(fromDateKey(d.date)) : '',
                value: d.totals.protein,
              }))}
              target={resolved.targets.protein}
              color={colors.protein}
              height={120}
              formatValue={(v) => `${formatInteger(v)} g`}
            />
          </Card>

          <Card style={styles.card}>
            <AppText variant="title3">
              Daily averages · {summary.data.loggedDays} day
              {summary.data.loggedDays === 1 ? '' : 's'} logged
            </AppText>
            {(
              [
                ['Calories', summary.data.average.calories, resolved.targets.calories, 'kcal'],
                ['Protein', summary.data.average.protein, resolved.targets.protein, 'g'],
                ['Carbs', summary.data.average.carbs, resolved.targets.carbs, 'g'],
                ['Fat', summary.data.average.fat, resolved.targets.fat, 'g'],
                ['Fiber', summary.data.average.fiber, resolved.targets.fiber, 'g'],
              ] as const
            ).map(([label, avg, target, unit]) => (
              <View key={label} style={styles.avgRow}>
                <AppText variant="subhead">{label}</AppText>
                <AppText variant="subhead" color="textSecondary" tabular>
                  {formatInteger(avg)} / {formatInteger(target)} {unit} ·{' '}
                  {Math.round(progressOf(avg, target) * 100)}%
                </AppText>
              </View>
            ))}
            <View style={styles.avgRow}>
              <AppText variant="subhead">Steps</AppText>
              <AppText variant="subhead" color="textSecondary" tabular>
                {formatInteger(summary.data.averageSteps)} / day
              </AppText>
            </View>
          </Card>
        </>
      )}

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText variant="title3">Weight</AppText>
          {first && last && weightPoints.length > 1 ? (
            <AppText variant="footnote" color="textSecondary">
              {formatDecimal(last.weightKg)} kg · {last.weightKg - first.weightKg > 0 ? '+' : ''}
              {formatDecimal(last.weightKg - first.weightKg)} kg since{' '}
              {formatShortDate(fromDateKey(first.date))}
            </AppText>
          ) : null}
        </View>
        {weightPoints.length > 1 ? (
          <LineChart
            accessibilityLabel="Weight trend"
            points={weightPoints.map((w) => ({ key: w.date, value: w.weightKg }))}
            color={colors.primary}
            formatValue={(v) => `${formatDecimal(v)} kg`}
          />
        ) : (
          <AppText variant="subhead" color="textSecondary">
            Log your weight at least twice to see a trend.
          </AppText>
        )}
        <Button
          label="Log weight"
          icon={Scale}
          variant="secondary"
          size="sm"
          onPress={() => router.push('/weight')}
        />
      </Card>

      <Card padding="sm">
        <ListRow
          icon={Sparkles}
          title="Nutrition assistant"
          subtitle="Ask about your day, foods and meal ideas"
          onPress={() => router.push('/assistant')}
        />
        <ListRow
          icon={Target}
          title="Daily targets"
          subtitle="See how targets are calculated"
          onPress={() => router.push('/targets')}
        />
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing.md },
  cardHeader: { gap: t.spacing.xxs },
  avgRow: { flexDirection: 'row', justifyContent: 'space-between' },
}));
