import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { FOOD_DATABASE } from '@/data/foods';
import * as foods from '@/database/foods-repository';
import { queryKeys } from '@/services/query-client';
import type { FoodItem } from '@/types/nutrition';

export function useCustomFoods() {
  return useQuery({ queryKey: queryKeys.customFoods, queryFn: foods.listCustomFoods });
}

const allFoodsCache = new WeakMap<FoodItem[], FoodItem[]>();

/** Bundled database plus the user's saved foods. Stable reference per data version. */
export function useSearchableFoods(): readonly FoodItem[] {
  const { data } = useCustomFoods();
  if (!data?.length) return FOOD_DATABASE;
  let merged = allFoodsCache.get(data);
  if (!merged) {
    merged = [...data, ...FOOD_DATABASE];
    allFoodsCache.set(data, merged);
  }
  return merged;
}

export function useSaveCustomFood() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: foods.saveCustomFood,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.customFoods }),
  });
}
