import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as diary from '@/database/diary-repository';
import { scaleNutrients, sumNutrients } from '@/features/nutrition/engine';
import { queryKeys } from '@/services/query-client';
import { MEAL_TYPES, type DiaryEntry, type MealType, type NewDiaryEntry, type Nutrients } from '@/types/nutrition';

export const entryNutrients = (entry: Pick<DiaryEntry, 'per100' | 'grams'>): Nutrients =>
  scaleNutrients(entry.per100, entry.grams);

export interface DaySummary {
  entries: DiaryEntry[];
  totals: Nutrients;
  byMeal: Record<MealType, { entries: DiaryEntry[]; totals: Nutrients }>;
}

export function summarizeDay(entries: DiaryEntry[]): DaySummary {
  const byMeal = Object.fromEntries(
    MEAL_TYPES.map((meal) => {
      const mealEntries = entries.filter((e) => e.meal === meal);
      return [meal, { entries: mealEntries, totals: sumNutrients(mealEntries.map(entryNutrients)) }];
    }),
  ) as DaySummary['byMeal'];
  return { entries, totals: sumNutrients(entries.map(entryNutrients)), byMeal };
}

export function useDaySummary(date: string) {
  return useQuery({
    queryKey: queryKeys.diaryDay(date),
    queryFn: () => diary.listEntries(date),
    select: summarizeDay,
  });
}

export function useEntry(id: number) {
  return useQuery({
    queryKey: queryKeys.diaryEntry(id),
    queryFn: () => diary.getEntry(id),
    enabled: Number.isFinite(id),
  });
}

export function useRecentFoods() {
  return useQuery({ queryKey: queryKeys.recentFoods, queryFn: () => diary.listRecentFoods(15) });
}

export function useDiaryRange(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.diaryRange(from, to),
    queryFn: () => diary.listEntriesInRange(from, to),
  });
}

function useInvalidateDiary() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: queryKeys.diary });
}

export function useAddEntries() {
  const invalidate = useInvalidateDiary();
  return useMutation({
    mutationFn: (entries: NewDiaryEntry[]) => diary.addEntries(entries),
    onSuccess: invalidate,
  });
}

export function useUpdateEntry() {
  const invalidate = useInvalidateDiary();
  return useMutation({
    mutationFn: ({ id, update }: { id: number; update: diary.EntryUpdate }) => diary.updateEntry(id, update),
    onSuccess: invalidate,
  });
}

export function useDeleteEntry() {
  const invalidate = useInvalidateDiary();
  return useMutation({
    mutationFn: (id: number) => diary.deleteEntry(id),
    onSuccess: invalidate,
  });
}
