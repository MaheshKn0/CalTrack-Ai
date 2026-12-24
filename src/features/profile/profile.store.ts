import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage, STORAGE_KEYS } from '@/services/storage';
import { reportError } from '@/utils/errors';

import {
  type ProfileInput,
  profileSchema,
  storedProfileSchema,
  type UserProfile,
} from './profile.schema';

interface ProfileState {
  /** `null` until the first-run setup is completed. */
  profile: UserProfile | null;
  saveProfile: (input: ProfileInput) => UserProfile;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      saveProfile: (input) => {
        // Validate at the storage boundary as well as in the form.
        const profile: UserProfile = {
          ...profileSchema.parse(input),
          updatedAt: new Date().toISOString(),
        };
        set({ profile });
        return profile;
      },
      clearProfile: () => set({ profile: null }),
    }),
    {
      name: STORAGE_KEYS.profile,
      storage: persistStorage,
      version: 1,
      partialize: ({ profile }) => ({ profile }),
      // Never trust persisted data blindly: a corrupt profile sends the user
      // back to setup instead of crashing calculations later.
      merge: (persisted, current) => {
        const raw = (persisted as { profile?: unknown } | undefined)?.profile;
        if (raw == null) return current;
        const result = storedProfileSchema.safeParse(raw);
        if (!result.success) {
          reportError(result.error, 'Discarding invalid stored profile');
          return current;
        }
        return { ...current, profile: result.data };
      },
    },
  ),
);

export const useProfile = () => useProfileStore((s) => s.profile);
export const useHasProfile = () => useProfileStore((s) => s.profile !== null);
