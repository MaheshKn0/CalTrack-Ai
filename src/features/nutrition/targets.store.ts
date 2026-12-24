import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage, STORAGE_KEYS } from '@/services/storage';
import type { DailyTargets } from '@/types/nutrition';

interface TargetsState {
  /** `auto` follows the profile; `custom` uses the values below. */
  mode: 'auto' | 'custom';
  custom: DailyTargets | null;
  /** null = calculated from body weight. */
  waterGoalMl: number | null;
  setCustomTargets: (targets: DailyTargets) => void;
  resetToAutoTargets: () => void;
  setWaterGoal: (ml: number | null) => void;
}

export const useTargetsStore = create<TargetsState>()(
  persist(
    (set) => ({
      mode: 'auto',
      custom: null,
      waterGoalMl: null,
      setCustomTargets: (custom) => set({ mode: 'custom', custom }),
      resetToAutoTargets: () => set({ mode: 'auto' }),
      setWaterGoal: (waterGoalMl) => set({ waterGoalMl }),
    }),
    {
      name: STORAGE_KEYS.targets,
      storage: persistStorage,
      version: 1,
      partialize: ({ mode, custom, waterGoalMl }) => ({ mode, custom, waterGoalMl }),
    },
  ),
);
