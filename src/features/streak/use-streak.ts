import { useDailyTotals } from '@/features/food-diary/daily-totals';
import type { DailyTargets } from '@/types/nutrition';
import { addDays, todayKey } from '@/utils/date';

import { calculateStreak, STREAK_WINDOW_DAYS, type StreakResult } from './streak';

/** Current goal streak. Refreshes automatically whenever food is added, edited or deleted. */
export function useStreak(targets: DailyTargets | undefined): StreakResult | undefined {
  const to = todayKey();
  const { data } = useDailyTotals(addDays(to, -(STREAK_WINDOW_DAYS - 1)), to);
  if (!data || !targets) return undefined;
  return calculateStreak(data, targets, to);
}
