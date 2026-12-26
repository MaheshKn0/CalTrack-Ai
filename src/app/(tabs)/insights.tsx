import { useIsFocused, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import BarChart3 from 'lucide-react-native/icons/chart-column-big';
import Footprints from 'lucide-react-native/icons/footprints';
import Scale from 'lucide-react-native/icons/scale';
import Target from 'lucide-react-native/icons/target';
import TrendingDown from 'lucide-react-native/icons/trending-down';
import TrendingUp from 'lucide-react-native/icons/trending-up';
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
    ProgressBar,
    Screen,
} from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { MacroSplitBar } from '@/components/diary/MacroSplitBar';
import { InsightsHero, type InsightsRange } from '@/components/insights/InsightsHero';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { useWeights } from '@/features/activity/queries';
import { useRangeSummary } from '@/features/analytics/use-range-summary';
import { progressOf } from '@/features/nutrition/engine';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { useProfile } from '@/features/profile';
import { makeStyles, useTheme } from '@/theme';
import { formatShortDate, formatWeekday, fromDateKey } from '@/utils/date';
import { formatCompact, formatDecimal, formatInteger } from '@/utils/format';

const MACROS = [
  { key: 'protein', label: 'Protein', color: C.green },
  { key: 'carbs', label: 'Carbs', color: '#A3CC1F' },
  { key: 'fat', label: 'Fat', color: '#F2B21B' },
  { key: 'fiber', label: 'Fiber', color: '#0D9488' },
] as const;

export default function InsightsScreen() {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const router = useRouter();
  const focused = useIsFocused();
  const [range, setRange] = useState<InsightsRange>(7);
  const summary = useRangeSummary(range);
  const weights = useWeights();
  const resolved = useDailyTargets();
  const profile = useProfile();
  const accent = scheme === 'dark' ? C.lime : C.wordmarkAccent;

  if (!resolved || !profile) return null;
  const { targets } = resolved;
  const data = summary.data;
  const logged = data?.loggedDays ?? 0;
  const days = data?.days ?? [];
  const label = (date: string) => (range === 7 ? formatWeekday(fromDateKey(date)) : '');
  const proteinDays = days.filter(
    (d) => d.entries > 0 && d.totals.protein >= targets.protein * 0.9,
  ).length;

  const weightPoints = [...(weights.data ?? [])].reverse().slice(-30);
  const firstWeight = weightPoints[0];
  const lastWeight = weightPoints[weightPoints.length - 1];
  const weightChange =
    firstWeight && lastWeight && weightPoints.length > 1
      ? lastWeight.weightKg - firstWeight.weightKg
      : null;

  return (
    <Screen testID="insights-screen">
      {focused ? <StatusBar style="light" /> : null}
      <InsightsHero range={range} onRangeChange={setRange} summary={data} targets={targets} />

      {data && logged === 0 ? (
        <Card padding="none">
          <EmptyState
            icon={BarChart3}
            title="No meals logged in this period"
            description="Log your meals for a few days to see your calorie, protein and macro trends here."
            action={{ label: 'Log food', onPress: () => router.push('/food/search') }}
          />
        </Card>
      ) : null}

      {data && logged > 0 ? (
        <>
          <View style={styles.section}>
            <SectionTitle title="Protein" meta={`${proteinDays}/${logged} days on target`} />
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <AppText variant="title2" tabular>
                  {formatInteger(data.average.protein)}
                  <AppText variant="subhead" color="textSecondary">
                    {` g avg · target ${targets.protein} g`}
                  </AppText>
                </AppText>
              </View>
              <BarChart
                accessibilityLabel="Protein per day"
                data={days.map((d) => ({
                  key: d.date,
                  label: label(d.date),
                  value: d.totals.protein,
                }))}
                target={targets.protein}
                color={C.green}
                colorEnd="#5ED69A"
                overColor={null}
                height={110}
                formatValue={(v) => `${formatInteger(v)} g`}
              />
            </Card>
          </View>

          <View style={styles.section}>
            <SectionTitle
              title="Average day"
              meta={`${logged} day${logged === 1 ? '' : 's'} logged`}
            />
            <Card style={styles.card}>
              <AppText variant="footnote" weight="semibold" color="textSecondary">
                Where your calories came from
              </AppText>
              <MacroSplitBar totals={data.average} variant="light" />
              <View style={styles.macroGrid}>
                {MACROS.map((m) => (
                  <View
                    key={m.key}
                    style={styles.macro}
                    accessible
                    accessibilityLabel={`${m.label}: average ${Math.round(data.average[m.key])} of ${targets[m.key]} grams`}
                  >
                    <View style={styles.macroTop}>
                      <AppText variant="footnote" color="textSecondary">
                        {m.label}
                      </AppText>
                      <AppText variant="footnote" weight="semibold" tabular>
                        {Math.round(progressOf(data.average[m.key], targets[m.key]) * 100)}%
                      </AppText>
                    </View>
                    <AppText variant="callout" weight="bold" tabular>
                      {formatInteger(data.average[m.key])}
                      <AppText variant="caption" color="textSecondary">
                        {` / ${targets[m.key]} g`}
                      </AppText>
                    </AppText>
                    <ProgressBar
                      progress={progressOf(data.average[m.key], targets[m.key])}
                      color={m.color}
                      height={6}
                    />
                  </View>
                ))}
              </View>
            </Card>
          </View>
        </>
      ) : null}

      {data ? (
        <View style={styles.section}>
          <SectionTitle
            title="Steps"
            meta={
              data.averageSteps > 0
                ? `${formatInteger(data.averageSteps)} avg / day`
                : 'No steps yet'
            }
          />
          <Card style={styles.card}>
            <View style={styles.inline}>
              <Footprints size={18} color={colors.steps} />
              <AppText variant="subhead" color="textSecondary">
                Goal {formatCompact(profile.dailyStepsMin)}–{formatCompact(profile.dailyStepsMax)}{' '}
                steps a day
              </AppText>
            </View>
            <BarChart
              accessibilityLabel="Steps per day"
              data={days.map((d) => ({ key: d.date, label: label(d.date), value: d.steps }))}
              target={profile.dailyStepsMin}
              color={colors.steps}
              colorEnd="#C4B5FD"
              overColor={null}
              height={100}
              formatValue={(v) => `${formatInteger(v)} steps`}
            />
          </Card>
        </View>
      ) : null}

      <View style={styles.section}>
        <SectionTitle
          title="Weight"
          meta={lastWeight ? `${formatDecimal(lastWeight.weightKg)} kg now` : 'Not logged yet'}
        />
        <Card style={styles.card}>
          {weightChange != null && firstWeight ? (
            <View
              style={[
                styles.changePill,
                {
                  backgroundColor:
                    weightChange <= 0 ? 'rgba(20, 184, 106, 0.12)' : 'rgba(217, 119, 6, 0.12)',
                },
              ]}
            >
              {weightChange <= 0 ? (
                <TrendingDown size={14} color={accent} />
              ) : (
                <TrendingUp size={14} color={colors.warning} />
              )}
              <AppText
                variant="caption"
                weight="semibold"
                tabular
                style={{ color: weightChange <= 0 ? accent : colors.warning }}
              >
                {weightChange > 0 ? '+' : ''}
                {formatDecimal(weightChange)} kg since{' '}
                {formatShortDate(fromDateKey(firstWeight.date))}
              </AppText>
            </View>
          ) : null}
          {weightPoints.length > 1 ? (
            <LineChart
              accessibilityLabel="Weight trend"
              points={weightPoints.map((w) => ({ key: w.date, value: w.weightKg }))}
              color={C.green}
              formatValue={(v) => `${formatDecimal(v)} kg`}
            />
          ) : (
            <AppText variant="subhead" color="textSecondary">
              Log your weight at least twice to see your trend.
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
      </View>

      <Card padding="sm">
        <ListRow
          icon={Target}
          title="Daily targets"
          subtitle={`${formatInteger(targets.calories)} kcal · ${targets.protein} g protein · see how they're calculated`}
          onPress={() => router.push('/targets')}
          testID="insights-targets"
        />
      </Card>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  card: { gap: t.spacing.md },
  cardHeader: { gap: t.spacing.xxs },
  inline: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  macroGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
  macro: { flexBasis: '46%', flexGrow: 1, gap: t.spacing.xs },
  macroTop: { flexDirection: 'row', justifyContent: 'space-between' },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: t.spacing.sm + 2,
    paddingVertical: t.spacing.xs,
    borderRadius: t.radius.pill,
  },
}));
