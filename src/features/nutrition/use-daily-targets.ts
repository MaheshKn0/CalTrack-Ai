import { useProfile, type UserProfile } from '@/features/profile';
import type { DailyTargets } from '@/types/nutrition';

import { calculateRecommendedTargets, calculateWaterGoalMl, type TargetBreakdown } from './engine';
import { useTargetsStore } from './targets.store';

export interface ResolvedTargets {
  targets: DailyTargets;
  recommended: TargetBreakdown;
  isCustom: boolean;
  waterGoalMl: number;
  weightKg: number;
}

interface TargetSettings {
  mode: 'auto' | 'custom';
  custom: DailyTargets | null;
  waterGoalMl: number | null;
}

/** Active targets: custom values when set, otherwise calculated from the profile. */
export function resolveTargets(profile: UserProfile, settings: TargetSettings): ResolvedTargets {
  const recommended = calculateRecommendedTargets(profile);
  const isCustom = settings.mode === 'custom' && settings.custom != null;
  return {
    targets: isCustom && settings.custom ? settings.custom : recommended.targets,
    recommended,
    isCustom,
    waterGoalMl: settings.waterGoalMl ?? calculateWaterGoalMl(profile),
    weightKg: profile.weightKg,
  };
}

export function useDailyTargets(): ResolvedTargets | null {
  const profile = useProfile();
  const mode = useTargetsStore((s) => s.mode);
  const custom = useTargetsStore((s) => s.custom);
  const waterGoalMl = useTargetsStore((s) => s.waterGoalMl);
  if (!profile) return null;
  return resolveTargets(profile, { mode, custom, waterGoalMl });
}
