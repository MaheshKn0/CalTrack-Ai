import { useActivityRange } from '@/features/activity/queries';
import { entryNutrients, useDiaryRange } from '@/features/food-diary/queries';
import { sumNutrients } from '@/features/nutrition/engine';
import type { Nutrients } from '@/types/nutrition';
import { addDays, todayKey } from '@/utils/date';

export interface DayTotals {
  date: string;
  totals: Nutrients;
  entries: number;
  steps: number;
  waterMl: number;
}

export interface RangeSummary {
  days: DayTotals[];
  loggedDays: number;
  /** Averages over days with at least one food entry. */
  average: Nutrients;
  averageSteps: number;
}

/** Per-day totals for the last `days` days (including today). */
export function useRangeSummary(days: number): { data: RangeSummary | undefined; isPending: boolean } {
  const to = todayKey();
  const from = addDays(to, -(days - 1));
  const diary = useDiaryRange(from, to);
  const activity = useActivityRange(from, to);
  if (!diary.data || !activity.data) return { data: undefined, isPending: true };

  const result: DayTotals[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const dayEntries = diary.data.filter((e) => e.date === date);
    const act = activity.data.find((a) => a.date === date);
    result.push({
      date,
      totals: sumNutrients(dayEntries.map(entryNutrients)),
      entries: dayEntries.length,
      steps: act?.steps ?? 0,
      waterMl: act?.waterMl ?? 0,
    });
  }
  const logged = result.filter((d) => d.entries > 0);
  const sum = sumNutrients(logged.map((d) => d.totals));
  const n = Math.max(1, logged.length);
  const stepDays = result.filter((d) => d.steps > 0);
  return {
    isPending: false,
    data: {
      days: result,
      loggedDays: logged.length,
      average: {
        calories: sum.calories / n,
        protein: sum.protein / n,
        carbs: sum.carbs / n,
        fat: sum.fat / n,
        fiber: sum.fiber / n,
      },
      averageSteps: stepDays.length ? stepDays.reduce((s, d) => s + d.steps, 0) / stepDays.length : 0,
    },
  };
}
