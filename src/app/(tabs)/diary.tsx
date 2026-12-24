import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Button, Card, Screen, Skeleton } from '@/components/common';
import { DayMeals } from '@/components/food/DayMeals';
import { NutrientGrid } from '@/components/nutrition/NutrientGrid';
import { useDaySummary } from '@/features/food-diary/queries';
import { progressOf } from '@/features/nutrition/engine';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { makeStyles, useTheme } from '@/theme';
import { addDays, formatRelativeDay, todayKey } from '@/utils/date';
import { formatInteger } from '@/utils/format';

export default function DiaryScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [date, setDate] = useState(todayKey);
  const day = useDaySummary(date);
  const resolved = useDailyTargets();
  const isToday = date === todayKey();

  return (
    <Screen title="Diary" subtitle="Food log" testID="diary-screen">
      <View style={styles.switcher}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous day"
          onPress={() => setDate((d) => addDays(d, -1))}
          style={styles.arrow}
          testID="diary-prev"
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>
        <View style={styles.dateLabel}>
          <AppText variant="title3" accessibilityLiveRegion="polite" testID="diary-date">
            {formatRelativeDay(date)}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {date}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next day"
          onPress={() => setDate((d) => addDays(d, 1))}
          disabled={isToday}
          style={[styles.arrow, isToday && styles.disabled]}
          testID="diary-next"
        >
          <ChevronRight size={22} color={colors.text} />
        </Pressable>
      </View>
      {!isToday ? (
        <Button
          label="Jump to today"
          variant="ghost"
          size="sm"
          onPress={() => setDate(todayKey())}
        />
      ) : null}

      {day.data && resolved ? (
        <>
          <Card style={styles.totals}>
            <View style={styles.totalsHeader}>
              <AppText variant="title3">Daily totals</AppText>
              <AppText variant="subhead" color="textSecondary" tabular>
                {formatInteger(day.data.totals.calories)} /{' '}
                {formatInteger(resolved.targets.calories)} kcal ·{' '}
                {Math.round(progressOf(day.data.totals.calories, resolved.targets.calories) * 100)}%
              </AppText>
            </View>
            <NutrientGrid nutrients={day.data.totals} />
          </Card>
          <DayMeals date={date} summary={day.data} />
        </>
      ) : (
        <Card style={styles.totals}>
          <Skeleton height={24} width="60%" />
          <Skeleton height={90} />
        </Card>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  switcher: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  disabled: { opacity: 0.35 },
  dateLabel: { alignItems: 'center' },
  totals: { gap: t.spacing.md },
  totalsHeader: { gap: t.spacing.xxs },
}));
