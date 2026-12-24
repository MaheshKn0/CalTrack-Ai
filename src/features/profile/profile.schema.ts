import { z } from 'zod';

export const GENDERS = ['male', 'female'] as const;
export const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'very_active'] as const;
export const FITNESS_GOALS = ['lose_fat', 'recomposition', 'maintain', 'build_muscle'] as const;

export type Gender = (typeof GENDERS)[number];
export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];
export type FitnessGoal = (typeof FITNESS_GOALS)[number];

export const PROFILE_LIMITS = {
  age: { min: 13, max: 100 },
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 30, max: 300 },
  steps: { min: 0, max: 60000 },
} as const;

const number = (label: string) => z.number({ error: `Enter your ${label}` });

const profileFields = z.object({
  age: number('age')
    .int('Use whole years')
    .min(PROFILE_LIMITS.age.min, `Must be at least ${PROFILE_LIMITS.age.min}`)
    .max(PROFILE_LIMITS.age.max, `Must be ${PROFILE_LIMITS.age.max} or less`),
  gender: z.enum(GENDERS),
  heightCm: number('height')
    .min(PROFILE_LIMITS.heightCm.min, `Must be at least ${PROFILE_LIMITS.heightCm.min} cm`)
    .max(PROFILE_LIMITS.heightCm.max, `Must be ${PROFILE_LIMITS.heightCm.max} cm or less`),
  weightKg: number('weight')
    .min(PROFILE_LIMITS.weightKg.min, `Must be at least ${PROFILE_LIMITS.weightKg.min} kg`)
    .max(PROFILE_LIMITS.weightKg.max, `Must be ${PROFILE_LIMITS.weightKg.max} kg or less`),
  goal: z.enum(FITNESS_GOALS),
  activityLevel: z.enum(ACTIVITY_LEVELS),
  dailyStepsMin: number('minimum steps')
    .int('Use whole steps')
    .min(PROFILE_LIMITS.steps.min, 'Cannot be negative')
    .max(
      PROFILE_LIMITS.steps.max,
      `Must be ${PROFILE_LIMITS.steps.max.toLocaleString('en-IN')} or less`,
    ),
  dailyStepsMax: number('maximum steps')
    .int('Use whole steps')
    .min(PROFILE_LIMITS.steps.min, 'Cannot be negative')
    .max(
      PROFILE_LIMITS.steps.max,
      `Must be ${PROFILE_LIMITS.steps.max.toLocaleString('en-IN')} or less`,
    ),
});

/** Validates profile form input. */
export const profileSchema = profileFields.refine((p) => p.dailyStepsMax >= p.dailyStepsMin, {
  path: ['dailyStepsMax'],
  error: 'Must be at least the minimum',
});

/** Validates what is read back from storage (input plus metadata). */
export const storedProfileSchema = profileFields
  .extend({ updatedAt: z.iso.datetime() })
  .refine((p) => p.dailyStepsMax >= p.dailyStepsMin, { path: ['dailyStepsMax'] });

export type ProfileInput = z.infer<typeof profileSchema>;
export type UserProfile = z.infer<typeof storedProfileSchema>;

/** Strips storage metadata so a saved profile can seed the edit form. */
export function toProfileInput({ updatedAt: _updatedAt, ...input }: UserProfile): ProfileInput {
  return input;
}
