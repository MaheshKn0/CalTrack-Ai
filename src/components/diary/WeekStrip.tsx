import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Pressable, Text, View } from 'react-native';

import { ON_DARK } from '@/components/brand/HeroPanel';
import { BRAND_COLORS as C } from '@/constants/brand-mark';
import { isGoalMet } from '@/features/streak/streak';
import { haptics } from '@/services/haptics';
import { fontFamily, makeStyles } from '@/theme';
import type { DailyTargets, Nutrients } from '@/types/nutrition';
import { addDays, dayOfMonth, formatRelativeDay, formatWeekday, fromDateKey, startOfWeek, todayKey } from '@/utils/date';

export interface WeekStripProps {
  selected: string;
  onSelect: (date: string) => void;
  totals: ReadonlyMap<string, Nutrients> | undefined;
  targets: DailyTargets;
}

/**
 * Monday–Sunday picker. The dot under each day shows its status:
 * lime = goal met, green ring = food logged, none = nothing logged.
 */
export function WeekStrip({ selected, onSelect, totals, targets }: WeekStripProps) {
  const styles = useStyles();
  const today = todayKey();
  const weekStart = startOfWeek(selected);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const canGoForward = addDays(weekStart, 7) <= today;

  const shiftWeek = (weeks: number) => {
    haptics.selection();
    const next = addDays(selected, weeks * 7);
    onSelect(next > today ? today : next);
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => shiftWeek(-1)}
        accessibilityRole="button"
        accessibilityLabel="Previous week"
        hitSlop={8}
        style={styles.arrow}
        testID="diary-prev-week"
      >
        <ChevronLeft size={18} color={ON_DARK.secondary} />
      </Pressable>

      <View style={styles.days}>
        {days.map((date) => {
          const isSelected = date === selected;
          const isToday = date === today;
          const future = date > today;
          const dayTotals = totals?.get(date);
          const logged = !!dayTotals && dayTotals.calories > 0;
          const met = isGoalMet(dayTotals, targets);
          return (
            <Pressable
              key={date}
              disabled={future}
              onPress={() => {
                if (isSelected) return;
                haptics.selection();
                onSelect(date);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: future }}
              accessibilityLabel={`${formatRelativeDay(date)}${met ? ', goal met' : logged ? ', food logged' : ''}`}
              style={[styles.day, isSelected && styles.daySelected, isToday && !isSelected && styles.dayToday, future && styles.dayFuture]}
              testID={`diary-day-${date}`}
            >
              <Text style={[styles.weekday, isSelected && styles.textSelected]} maxFontSizeMultiplier={1.1}>
                {formatWeekday(fromDateKey(date))}
              </Text>
              <Text style={[styles.number, isSelected && styles.textSelected]} maxFontSizeMultiplier={1.1}>
                {dayOfMonth(date)}
              </Text>
              <View
                style={[
                  styles.dot,
                  met ? styles.dotMet : logged ? styles.dotLogged : null,
                  isSelected && met && styles.dotMetOnLime,
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => shiftWeek(1)}
        disabled={!canGoForward}
        accessibilityRole="button"
        accessibilityLabel="Next week"
        hitSlop={8}
        style={[styles.arrow, !canGoForward && styles.arrowDisabled]}
        testID="diary-next-week"
      >
        <ChevronRight size={18} color={ON_DARK.secondary} />
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs, marginHorizontal: -t.spacing.sm },
  arrow: { width: 28, height: 56, alignItems: 'center', justifyContent: 'center' },
  arrowDisabled: { opacity: 0.3 },
  days: { flex: 1, flexDirection: 'row', gap: 4 },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: t.spacing.sm,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  daySelected: { backgroundColor: C.lime },
  dayToday: { borderColor: 'rgba(198, 244, 50, 0.55)' },
  dayFuture: { opacity: 0.35 },
  weekday: { fontFamily, fontSize: 11, fontWeight: '500', color: ON_DARK.secondary },
  number: { fontFamily, fontSize: 17, fontWeight: '700', color: ON_DARK.primary, fontVariant: ['tabular-nums'] },
  textSelected: { color: C.ink },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 1 },
  dotLogged: { borderWidth: 1.5, borderColor: C.green },
  dotMet: { backgroundColor: C.lime },
  dotMetOnLime: { backgroundColor: C.ink },
}));
