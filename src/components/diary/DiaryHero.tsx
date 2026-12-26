import { Pressable, Text, View } from 'react-native';

import { HeroPanel, ON_DARK } from '@/components/brand/HeroPanel';
import { AnimatedNumber, ProgressBar } from '@/components/common';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { progressOf } from '@/features/nutrition/engine';
import { isGoalMet } from '@/features/streak/streak';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles } from '@/theme';
import type { DailyTargets, Nutrients } from '@/types/nutrition';
import { formatLongDate, formatRelativeDay, fromDateKey, todayKey } from '@/utils/date';
import { formatInteger } from '@/utils/format';

import { MacroSplitBar } from './MacroSplitBar';
import { WeekStrip } from './WeekStrip';

const MACROS = [
  { key: 'protein', label: 'Protein', color: C.green },
  { key: 'carbs', label: 'Carbs', color: C.lime },
  { key: 'fat', label: 'Fat', color: '#FFC233' },
  { key: 'fiber', label: 'Fiber', color: '#7DE3B0' },
] as const;

export interface DiaryHeroProps {
  date: string;
  onSelectDate: (date: string) => void;
  dayTotals: Nutrients;
  weekTotals: ReadonlyMap<string, Nutrients> | undefined;
  targets: DailyTargets;
}

/** Dark Diary header: week picker, the day's calories with a status chip, calorie split and macros. */
export function DiaryHero({ date, onSelectDate, dayTotals, weekTotals, targets }: DiaryHeroProps) {
  const styles = useStyles();
  const isToday = date === todayKey();
  const remaining = Math.round(targets.calories - dayTotals.calories);
  const met = isGoalMet(dayTotals, targets);
  const status =
    dayTotals.calories <= 0
      ? { text: 'Nothing logged', tone: styles.chipMuted }
      : met
        ? { text: 'Goal met 🔥', tone: styles.chipLime }
        : remaining >= 0
          ? { text: `${formatInteger(remaining)} kcal left`, tone: styles.chipGreen }
          : { text: `${formatInteger(-remaining)} kcal over`, tone: styles.chipOver };

  return (
    <HeroPanel glow={{ x: 0.85, y: 0 }} testID="diary-hero">
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
            Diary
          </Text>
          <Text style={styles.subtitle} accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.3} testID="diary-date">
            {formatRelativeDay(date)} · {formatLongDate(fromDateKey(date))}
          </Text>
        </View>
        {!isToday ? (
          <Pressable
            onPress={() => {
              haptics.selection();
              onSelectDate(todayKey());
            }}
            accessibilityRole="button"
            accessibilityLabel="Jump to today"
            style={styles.todayButton}
            testID="diary-today"
          >
            <Text style={styles.todayText}>Today</Text>
          </Pressable>
        ) : null}
      </View>

      <WeekStrip selected={date} onSelect={onSelectDate} totals={weekTotals} targets={targets} />

      <View style={styles.summary}>
        <View style={styles.kcalRow}>
          <View>
            <View style={styles.kcalValue}>
              <AnimatedNumber value={dayTotals.calories} style={styles.kcal} />
              <Text style={styles.kcalUnit}>kcal</Text>
            </View>
            <Text style={styles.kcalTarget} maxFontSizeMultiplier={1.3}>
              of {formatInteger(targets.calories)} target · {Math.round(progressOf(dayTotals.calories, targets.calories) * 100)}%
            </Text>
          </View>
          <View style={[styles.chip, status.tone]}>
            <Text style={[styles.chipText, status.tone === styles.chipLime && styles.chipTextDark]} maxFontSizeMultiplier={1.2}>
              {status.text}
            </Text>
          </View>
        </View>

        <MacroSplitBar totals={dayTotals} />

        <View style={styles.macros}>
          {MACROS.map((m, i) => (
            <View
              key={m.key}
              style={styles.macro}
              accessible
              accessibilityLabel={`${m.label} ${Math.round(dayTotals[m.key])} of ${targets[m.key]} grams`}
            >
              <Text style={styles.macroLabel} maxFontSizeMultiplier={1.2}>
                {m.label}
              </Text>
              <Text style={styles.macroValue} maxFontSizeMultiplier={1.2}>
                {formatInteger(dayTotals[m.key])}
                <Text style={styles.macroTarget}> / {targets[m.key]} g</Text>
              </Text>
              <ProgressBar
                progress={progressOf(dayTotals[m.key], targets[m.key])}
                color={m.color}
                height={5}
                trackColor="rgba(255, 255, 255, 0.10)"
                delay={250 + i * 80}
              />
            </View>
          ))}
        </View>
      </View>
    </HeroPanel>
  );
}

const useStyles = makeStyles((t) => ({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: t.spacing.md },
  titleBlock: { flex: 1, gap: t.spacing.xxs },
  title: { fontFamily: 'Sora', fontSize: 30, fontWeight: '800', letterSpacing: -0.8, color: ON_DARK.primary },
  subtitle: { fontFamily, fontSize: 14, color: ON_DARK.secondary },
  todayButton: {
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: C.lime,
  },
  todayText: { fontFamily, fontSize: 13, fontWeight: '700', color: C.ink },

  summary: {
    gap: t.spacing.lg,
    padding: t.spacing.lg,
    borderRadius: t.radius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  kcalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing.md },
  kcalValue: { flexDirection: 'row', alignItems: 'baseline', gap: t.spacing.xs },
  kcal: { fontFamily, fontSize: 34, fontWeight: '700', letterSpacing: -1, color: ON_DARK.primary },
  kcalUnit: { fontFamily, fontSize: 15, fontWeight: '600', color: ON_DARK.secondary },
  kcalTarget: { fontFamily, fontSize: 13, color: ON_DARK.secondary },
  chip: { paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.xs + 2, borderRadius: t.radius.pill },
  chipText: { fontFamily, fontSize: 12, fontWeight: '700', color: ON_DARK.primary },
  chipTextDark: { color: C.ink },
  chipLime: { backgroundColor: C.lime },
  chipGreen: { backgroundColor: 'rgba(20, 184, 106, 0.25)' },
  chipOver: { backgroundColor: 'rgba(255, 77, 46, 0.25)' },
  chipMuted: { backgroundColor: 'rgba(255, 255, 255, 0.08)' },

  macros: { flexDirection: 'row', gap: t.spacing.md },
  macro: { flex: 1, gap: t.spacing.xs },
  macroLabel: { fontFamily, fontSize: 11, fontWeight: '500', color: ON_DARK.secondary },
  macroValue: { fontFamily, fontSize: 15, fontWeight: '700', color: ON_DARK.primary, fontVariant: ['tabular-nums'] },
  macroTarget: { fontSize: 11, fontWeight: '500', color: ON_DARK.tertiary },
}));
