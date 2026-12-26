import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { View } from 'react-native';

import { Card, Screen, Skeleton } from '@/components/common';
import { SectionTitle } from '@/components/dashboard/SectionTitle';
import { DiaryHero } from '@/components/diary/DiaryHero';
import { DayMeals } from '@/components/food/DayMeals';
import { useDailyTotals } from '@/features/food-diary/daily-totals';
import { useDaySummary } from '@/features/food-diary/queries';
import { EMPTY_NUTRIENTS } from '@/features/nutrition/engine';
import { useDailyTargets } from '@/features/nutrition/use-daily-targets';
import { makeStyles } from '@/theme';
import { addDays, startOfWeek, todayKey } from '@/utils/date';
import { formatInteger } from '@/utils/format';

export default function DiaryScreen() {
  const styles = useStyles();
  const focused = useIsFocused();
  const [date, setDate] = useState(todayKey);
  const day = useDaySummary(date);
  const resolved = useDailyTargets();
  const weekStart = startOfWeek(date);
  const week = useDailyTotals(weekStart, addDays(weekStart, 6));

  if (!resolved) return null;
  const entries = day.data?.entries.length ?? 0;

  return (
    <Screen testID="diary-screen">
      {/* Light status bar icons over the dark hero, only while Diary is visible. */}
      {focused ? <StatusBar style="light" /> : null}
      <DiaryHero
        date={date}
        onSelectDate={setDate}
        dayTotals={day.data?.totals ?? EMPTY_NUTRIENTS}
        weekTotals={week.data}
        targets={resolved.targets}
      />

      <View style={styles.section}>
        <SectionTitle
          title="Meals"
          meta={
            entries
              ? `${entries} item${entries === 1 ? '' : 's'} · ${formatInteger(day.data?.totals.calories ?? 0)} kcal`
              : 'Nothing logged yet'
          }
        />
        {day.data ? (
          <DayMeals date={date} summary={day.data} />
        ) : (
          <Card style={styles.skeleton}>
            <Skeleton height={24} width="60%" />
            <Skeleton height={60} />
          </Card>
        )}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing.md },
  skeleton: { gap: t.spacing.md },
}));
