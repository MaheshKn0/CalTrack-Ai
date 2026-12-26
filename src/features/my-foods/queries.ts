import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as foods from '@/database/foods-repository';
import { queryKeys } from '@/services/query-client';

const myFoodsKey = [...queryKeys.customFoods, 'mine'] as const;
const myFoodKey = (id: string) => [...queryKeys.customFoods, 'one', id] as const;

export function useMyFoods() {
  return useQuery({ queryKey: myFoodsKey, queryFn: foods.listMyFoods });
}

export function useMyFood(id: string | undefined) {
  return useQuery({
    queryKey: myFoodKey(id ?? ''),
    queryFn: () => foods.getCustomFood(id ?? ''),
    enabled: !!id,
  });
}

/** Saving or deleting refreshes My Foods and food search. */
function useInvalidateFoods() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: queryKeys.customFoods });
}

export function useSaveMyFood() {
  const invalidate = useInvalidateFoods();
  return useMutation({ mutationFn: foods.saveCustomFood, onSuccess: invalidate });
}

export function useDeleteMyFood() {
  const invalidate = useInvalidateFoods();
  return useMutation({ mutationFn: foods.deleteCustomFood, onSuccess: invalidate });
}
