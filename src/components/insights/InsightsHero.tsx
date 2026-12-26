import { Pressable, Text, View } from 'react-native';

import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { BarChart } from '@/components/charts/BarChart';
import { AnimatedNumber } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import type { RangeSummary } from '@/features/analytics/use-range-summary';
import { isGoalMet } from '@/features/streak/streak';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles } from '@/theme';
import type { DailyTargets } from '@/types/nutrition';
import { formatShortDate, formatWeekday, fromDateKey } from '@/utils/date';
import { formatInteger } from '@/utils/format';

export type InsightsRange = 7 | 30;

export interface InsightsHeroProps {
  range: InsightsRange;
  onRangeChange: (range: InsightsRange) => void;
  summary: RangeSummary | undefined;
  targets: DailyTargets;
}

const RANGES: InsightsRange[] = [7, 30];

/** Dark Insights header: range switch, average calories, daily bars and key stats. */
export function InsightsHero({ range, onRangeChange, summary, targets }: InsightsHeroProps) {
  const styles = useStyles();
  const days = summary?.days ?? [];
  const logged = summary?.loggedDays ?? 0;
  const avg = Math.round(summary?.average.calories ?? 0);
  const goalDays = days.filter((d) => d.entries > 0 && isGoalMet(d.totals, targets)).length;
  const delta = avg - targets.calories;
  const first = days[0];
  const last = days[days.length - 1];

  const chip =
    logged === 0
      ? null
      : Math.abs(delta) <= targets.calories * 0.1
        ? { text: 'On target', style: styles.chipLime, dark: true }
        : delta < 0
          ? { text: `${formatInteger(-delta)} kcal under`, style: styles.chipGreen, dark: false }
          : { text: `${formatInteger(delta)} kcal over`, style: styles.chipOver, dark: false };

  return (
    <HeroPanel glow={{ x: 0.5, y: 0 }} testID="insights-hero">
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
            Insights
          </Text>
          <Text style={styles.subtitle} maxFontSizeMultiplier={1.3}>
            {first && last
              ? `${formatShortDate(fromDateKey(first.date))} – ${formatShortDate(fromDateKey(last.date))}`
              : `Last ${range} days`}
          </Text>
        </View>
        <View style={styles.toggle} accessibilityRole="radiogroup" accessibilityLabel="Time range">
          {RANGES.map((r) => {
            const selected = r === range;
            return (
              <Pressable
                key={r}
                onPress={() => {
                  if (selected) return;
                  haptics.selection();
                  onRangeChange(r);
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`Last ${r} days`}
                style={[styles.toggleItem, selected && styles.toggleItemSelected]}
                testID={`insights-range-${r}`}
              >
                <Text style={[styles.toggleText, selected && styles.toggleTextSelected]}>{r}D</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.avgRow}>
        <View>
          <Text style={styles.overline}>AVG DAILY CALORIES</Text>
          <View style={styles.kcalRow}>
            <AnimatedNumber value={avg} style={styles.kcal} />
            <Text style={styles.kcalUnit}>kcal</Text>
          </View>
          <Text style={styles.targetText}>Target {formatInteger(targets.calories)} kcal</Text>
        </View>
        {chip ? (
          <View style={[styles.chip, chip.style]}>
            <Text style={[styles.chipText, chip.dark && styles.chipTextDark]}>{chip.text}</Text>
          </View>
        ) : null}
      </View>

      <BarChart
        accessibilityLabel="Calories per day"
        data={days.map((d) => ({
          key: d.date,
          label: range === 7 ? formatWeekday(fromDateKey(d.date)) : '',
          value: d.totals.calories,
        }))}
        target={targets.calories}
        color={C.green}
        colorEnd={C.lime}
        height={range === 7 ? 130 : 110}
        targetColor="rgba(255, 255, 255, 0.35)"
        labelColor={ON_DARK.secondary}
        emptyColor="rgba(255, 255, 255, 0.10)"
        overColor="#FF7A59"
        formatValue={(v) => `${formatInteger(v)} kcal`}
      />

      <View style={styles.stats}>
        <Stat label="Days logged" value={`${logged}/${range}`} />
        <Stat label="Goal days 🔥" value={String(goalDays)} />
        <Stat label="Avg protein" value={`${Math.round(summary?.average.protein ?? 0)} g`} />
      </View>
    </HeroPanel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statValue} maxFontSizeMultiplier={1.2}>
        {value}
      </Text>
      <Text style={styles.statLabel} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: t.spacing.md },
  titleBlock: { flex: 1, gap: t.spacing.xxs },
  title: { fontFamily: 'Sora', fontSize: 30, fontWeight: '800', letterSpacing: -0.8, color: ON_DARK.primary },
  subtitle: { fontFamily, fontSize: 14, color: ON_DARK.secondary },
  toggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: t.radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  toggleItem: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs + 2, borderRadius: t.radius.pill },
  toggleItemSelected: { backgroundColor: C.lime },
  toggleText: { fontFamily, fontSize: 13, fontWeight: '700', color: ON_DARK.secondary },
  toggleTextSelected: { color: C.ink },

  avgRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing.md },
  overline: { fontFamily, fontSize: 11, fontWeight: '600', letterSpacing: 0.8, color: ON_DARK.secondary },
  kcalRow: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  kcal: { fontFamily, fontSize: 38, fontWeight: '700', letterSpacing: -1, color: ON_DARK.primary },
  kcalUnit: { fontFamily, fontSize: 15, fontWeight: '600', color: ON_DARK.secondary },
  targetText: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
  chip: { paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.xs + 2, borderRadius: t.radius.pill },
  chipText: { fontFamily, fontSize: 12, fontWeight: '700', color: ON_DARK.primary },
  chipTextDark: { color: C.ink },
  chipLime: { backgroundColor: C.lime },
  chipGreen: { backgroundColor: 'rgba(20, 184, 106, 0.25)' },
  chipOver: { backgroundColor: 'rgba(255, 77, 46, 0.25)' },

  stats: { flexDirection: 'row', gap: t.spacing.sm },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: t.spacing.md,
    borderRadius: t.radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statValue: { fontFamily, fontSize: 18, fontWeight: '700', color: ON_DARK.primary, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily, fontSize: 11, color: ON_DARK.secondary },
}));
