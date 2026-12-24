import { createMMKV } from 'react-native-mmkv';

/**
 * Single app-wide MMKV instance for small, synchronous key-value data
 * (profile, settings). Structured history (food diary) will live in SQLite.
 */
export const storage = createMMKV({ id: 'caltrackai' });
