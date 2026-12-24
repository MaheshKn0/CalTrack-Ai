import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as activity from '@/database/activity-repository';
import { useProfile, useProfileStore } from '@/features/profile';
import { queryKeys } from '@/services/query-client';

export function useActivity(date: string) {
  return useQuery({ queryKey: queryKeys.activityDay(date), queryFn: () => activity.getActivity(date) });
}

export function useActivityRange(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.activityRange(from, to),
    queryFn: () => activity.listActivityInRange(from, to),
  });
}

export function useWeights() {
  return useQuery({ queryKey: queryKeys.weights, queryFn: activity.listWeights });
}

function useInvalidate(key: readonly unknown[]) {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: key });
}

export function useSetSteps() {
  const invalidate = useInvalidate(queryKeys.activity);
  return useMutation({
    mutationFn: ({ date, steps }: { date: string; steps: number }) => activity.setSteps(date, steps),
    onSuccess: invalidate,
  });
}

export function useChangeWater() {
  const invalidate = useInvalidate(queryKeys.activity);
  return useMutation({
    mutationFn: ({ date, deltaMl }: { date: string; deltaMl: number }) => activity.changeWater(date, deltaMl),
    onSuccess: invalidate,
  });
}

/**
 * Logs a weight. When it is the latest entry, the profile weight is updated too,
 * so calorie and protein targets follow your current weight.
 */
export function useSaveWeight() {
  const invalidate = useInvalidate(queryKeys.weights);
  const profile = useProfile();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  return useMutation({
    mutationFn: async ({ date, weightKg }: { date: string; weightKg: number }) => {
      await activity.saveWeight(date, weightKg);
      const latest = (await activity.listWeights())[0];
      if (profile && latest && latest.date === date) {
        const { updatedAt: _ignored, ...input } = profile;
        saveProfile({ ...input, weightKg });
      }
    },
    onSuccess: invalidate,
  });
}

export function useDeleteWeight() {
  const invalidate = useInvalidate(queryKeys.weights);
  return useMutation({ mutationFn: (date: string) => activity.deleteWeight(date), onSuccess: invalidate });
}
