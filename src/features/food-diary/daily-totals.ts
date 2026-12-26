import { useQuery } from '@tanstack/react-query';

import { listEntriesInRange } from '@/database/diary-repository';
import { scaleNutrients, sumNutrients } from '@/features/nutrition/engine';
import { queryKeys } from '@/services/query-client';
import type { DiaryEntry, Nutrients } from '@/types/nutrition';

/** Per-day nutrient totals. Stable function, so TanStack Query only regroups when the diary changes. */
export function totalsByDate(entries: DiaryEntry[]): Map<string, Nutrients> {
  const grouped = new Map<string, Nutrients[]>();
  for (const entry of entries) {
    const list = grouped.get(entry.date) ?? [];
    list.push(scaleNutrients(entry.per100, entry.grams));
    grouped.set(entry.date, list);
  }
  const totals = new Map<string, Nutrients>();
  for (const [date, list] of grouped) totals.set(date, sumNutrients(list));
  return totals;
}

/** Totals for every logged day in [from, to]. Updates after any diary change. */
export function useDailyTotals(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.diaryRange(from, to),
    queryFn: () => listEntriesInRange(from, to),
    select: totalsByDate,
  });
}
