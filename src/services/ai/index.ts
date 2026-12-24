import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

import { useSettingsStore } from '@/store/settings-store';

import { GeminiProvider } from './gemini';
import { AiError, type AiProvider } from './types';

export * from './types';

const API_KEY = 'gemini-api-key';
export const DEFAULT_AI_MODEL = 'gemini-helium';

/** Tracks whether a key exists, without exposing it to the UI. */
export const useAiStatus = create<{ configured: boolean | null; refresh: () => Promise<void> }>()((set) => ({
  configured: null,
  refresh: async () => {
    const key = await SecureStore.getItemAsync(API_KEY);
    set({ configured: !!key });
  },
}));

/** The key lives in Android Keystore-backed SecureStore, never in the APK or source. */
export async function saveApiKey(key: string) {
  await SecureStore.setItemAsync(API_KEY, key.trim());
  await useAiStatus.getState().refresh();
}

export async function removeApiKey() {
  await SecureStore.deleteItemAsync(API_KEY);
  await useAiStatus.getState().refresh();
}

export async function getAiProvider(): Promise<AiProvider> {
  const key = await SecureStore.getItemAsync(API_KEY);
  if (!key) {
    throw new AiError('Add your Gemini API key in Profile → AI settings to use AI features.', 'not_configured');
  }
  const model = useSettingsStore.getState().aiModel.trim() || DEFAULT_AI_MODEL;
  return new GeminiProvider(key, model);
}
