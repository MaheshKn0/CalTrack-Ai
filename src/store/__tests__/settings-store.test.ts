import { STORAGE_KEYS, storage } from '@/services/storage';

import { useSettingsStore } from '../settings-store';

beforeEach(() => {
  storage.clearAll();
  useSettingsStore.setState({ themePreference: 'system', hapticsEnabled: true });
});

describe('settings store', () => {
  it('persists theme and haptics preferences', () => {
    useSettingsStore.getState().setThemePreference('dark');
    useSettingsStore.getState().setHapticsEnabled(false);

    const persisted = JSON.parse(storage.getString(STORAGE_KEYS.settings) ?? '{}');
    expect(persisted.state).toEqual({ themePreference: 'dark', hapticsEnabled: false });
  });

  it('falls back to defaults for invalid persisted values', async () => {
    storage.set(
      STORAGE_KEYS.settings,
      JSON.stringify({ state: { themePreference: 'neon', hapticsEnabled: 'yes' }, version: 1 }),
    );

    await useSettingsStore.persist.rehydrate();

    expect(useSettingsStore.getState().themePreference).toBe('system');
    expect(useSettingsStore.getState().hapticsEnabled).toBe(true);
  });
});
