import type { DailyTargets, Nutrients } from '@/types/nutrition';
import { addDays } from '@/utils/date';

/**
 * A day "completes the goal" when calories land within 10% of the target and
 * protein reaches 90% of the target: both matter for losing fat while keeping muscle.
 */
export const STREAK_RULES = {
  minCalorieRatio: 0.9,
  maxCalorieRatio: 1.1,
  minProteinRatio: 0.9,
} as const;

/** Days of history read to count the streak. */
export const STREAK_WINDOW_DAYS = 90;

type DayTotals = Pick<Nutrients, 'calories' | 'protein'>;

export function isGoalMet(totals: DayTotals | undefined, targets: DailyTargets): boolean {
  if (!totals || targets.calories <= 0) return false;
  const calorieRatio = totals.calories / targets.calories;
  const proteinRatio = targets.protein > 0 ? totals.protein / targets.protein : 1;
  return (
    calorieRatio >= STREAK_RULES.minCalorieRatio &&
    calorieRatio <= STREAK_RULES.maxCalorieRatio &&
    proteinRatio >= STREAK_RULES.minProteinRatio
  );
}

export interface StreakResult {
  /** Consecutive completed days, including today once it is completed. */
  count: number;
  /** Today's goal is already completed (flame lit). */
  todayDone: boolean;
}

/**
 * Counts back from today. An unfinished today doesn't break the streak: it
 * still shows the run that ended yesterday, so you can keep it alive.
 */
export function calculateStreak(
  totalsByDate: ReadonlyMap<string, DayTotals>,
  targets: DailyTargets,
  today: string,
): StreakResult {
  const todayDone = isGoalMet(totalsByDate.get(today), targets);
  let count = todayDone ? 1 : 0;
  for (let i = 1; i < STREAK_WINDOW_DAYS; i++) {
    if (!isGoalMet(totalsByDate.get(addDays(today, -i)), targets)) break;
    count++;
  }
  return { count, todayDone };
}
