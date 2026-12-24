import { STORAGE_KEYS, storage } from '@/services/storage';

import { DEFAULT_PROFILE } from '../profile.defaults';
import { useProfileStore } from '../profile.store';

const readPersisted = () => {
  const raw = storage.getString(STORAGE_KEYS.profile);
  return raw ? (JSON.parse(raw) as { state: { profile: unknown }; version: number }) : undefined;
};

const writePersisted = (profile: unknown) =>
  storage.set(STORAGE_KEYS.profile, JSON.stringify({ state: { profile }, version: 1 }));

beforeEach(() => {
  storage.clearAll();
  useProfileStore.setState({ profile: null });
});

describe('profile store', () => {
  it('starts without a profile so first launch shows setup', () => {
    expect(useProfileStore.getState().profile).toBeNull();
  });

  it('saves the profile with a timestamp and persists it to MMKV', () => {
    const saved = useProfileStore.getState().saveProfile({ ...DEFAULT_PROFILE, weightKg: 61.5 });

    expect(saved.weightKg).toBe(61.5);
    expect(Number.isNaN(Date.parse(saved.updatedAt))).toBe(false);
    expect(useProfileStore.getState().profile).toEqual(saved);
    expect(readPersisted()).toEqual({ state: { profile: saved }, version: 1 });
  });

  it('refuses to save invalid input and keeps the previous profile', () => {
    const saved = useProfileStore.getState().saveProfile(DEFAULT_PROFILE);

    expect(() => useProfileStore.getState().saveProfile({ ...DEFAULT_PROFILE, age: -1 })).toThrow();
    expect(useProfileStore.getState().profile).toEqual(saved);
  });

  it('restores a valid persisted profile on rehydration (app restart)', async () => {
    const stored = { ...DEFAULT_PROFILE, age: 26, updatedAt: '2026-12-01T10:00:00.000Z' };
    writePersisted(stored);

    await useProfileStore.persist.rehydrate();

    expect(useProfileStore.getState().profile).toEqual(stored);
  });

  it('discards a corrupt persisted profile instead of crashing', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    writePersisted({ ...DEFAULT_PROFILE, heightCm: 'tall' });

    await useProfileStore.persist.rehydrate();

    expect(useProfileStore.getState().profile).toBeNull();
    consoleError.mockRestore();
  });

  it('clears the profile', () => {
    useProfileStore.getState().saveProfile(DEFAULT_PROFILE);
    useProfileStore.getState().clearProfile();
    expect(useProfileStore.getState().profile).toBeNull();
  });
});
