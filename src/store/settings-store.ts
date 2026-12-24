import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage, STORAGE_KEYS } from '@/services/storage';

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** Where daily steps come from. */
export type StepsSource = 'manual' | 'health-connect';

const DEFAULT_AI_MODEL = 'gemini-helium';

interface SettingsState {
  themePreference: ThemePreference;
  hapticsEnabled: boolean;
  aiModel: string;
  stepsSource: StepsSource;
  setThemePreference: (preference: ThemePreference) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setAiModel: (model: string) => void;
  setStepsSource: (source: StepsSource) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themePreference: 'system',
      hapticsEnabled: true,
      aiModel: DEFAULT_AI_MODEL,
      stepsSource: 'manual',
      setThemePreference: (themePreference) => set({ themePreference }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setAiModel: (aiModel) => set({ aiModel: aiModel.trim() || DEFAULT_AI_MODEL }),
      setStepsSource: (stepsSource) => set({ stepsSource }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: persistStorage,
      version: 1,
      partialize: ({ themePreference, hapticsEnabled, aiModel, stepsSource }) => ({
        themePreference,
        hapticsEnabled,
        aiModel,
        stepsSource,
      }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<SettingsState>;
        return {
          ...current,
          themePreference: THEME_PREFERENCES.includes(saved.themePreference as ThemePreference)
            ? (saved.themePreference as ThemePreference)
            : current.themePreference,
          hapticsEnabled:
            typeof saved.hapticsEnabled === 'boolean'
              ? saved.hapticsEnabled
              : current.hapticsEnabled,
          aiModel:
            typeof saved.aiModel === 'string' && saved.aiModel ? saved.aiModel : current.aiModel,
          stepsSource: saved.stepsSource === 'health-connect' ? 'health-connect' : 'manual',
        };
      },
    },
  ),
);
