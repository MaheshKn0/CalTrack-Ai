import type { ProfileInput } from './profile.schema';

/**
 * Starting values for first-time setup. They are only used to pre-fill the
 * setup form; the rest of the app reads the saved profile from the store.
 */
export const DEFAULT_PROFILE: Readonly<ProfileInput> = {
  age: 25,
  gender: 'male',
  heightCm: 155,
  weightKg: 60,
  goal: 'recomposition',
  activityLevel: 'active',
  dailyStepsMin: 10000,
  dailyStepsMax: 12000,
};
