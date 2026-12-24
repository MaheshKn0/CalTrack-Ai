import { createJSONStorage, type StateStorage } from 'zustand/middleware';

import { storage } from './mmkv';

const mmkvStateStorage: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => {
    storage.remove(name);
  },
};

/**
 * Synchronous JSON storage for Zustand `persist`. Because MMKV reads are
 * synchronous, stores are hydrated before the first render (no loading flash).
 */
export const persistStorage = createJSONStorage(() => mmkvStateStorage);
