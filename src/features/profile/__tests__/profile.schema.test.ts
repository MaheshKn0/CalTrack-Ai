import { DEFAULT_PROFILE } from '../profile.defaults';
import { profileSchema, storedProfileSchema, toProfileInput } from '../profile.schema';

const errorsFor = (input: unknown) => {
  const result = profileSchema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]));
};

describe('profileSchema', () => {
  it('accepts the default starting profile', () => {
    expect(profileSchema.safeParse(DEFAULT_PROFILE).success).toBe(true);
  });

  it('uses the requested starting values', () => {
    expect(DEFAULT_PROFILE).toEqual({
      age: 25,
      gender: 'male',
      heightCm: 155,
      weightKg: 60,
      goal: 'recomposition',
      activityLevel: 'active',
      dailyStepsMin: 10000,
      dailyStepsMax: 12000,
    });
  });

  it('reports empty numeric fields (NaN) with a friendly message', () => {
    expect(errorsFor({ ...DEFAULT_PROFILE, age: Number.NaN })).toEqual({ age: 'Enter your age' });
  });

  it('rejects out-of-range and fractional ages', () => {
    expect(errorsFor({ ...DEFAULT_PROFILE, age: 9 }).age).toBe('Must be at least 13');
    expect(errorsFor({ ...DEFAULT_PROFILE, age: 25.5 }).age).toBe('Use whole years');
  });

  it('allows decimal weight and height', () => {
    expect(
      profileSchema.safeParse({ ...DEFAULT_PROFILE, weightKg: 60.4, heightCm: 155.5 }).success,
    ).toBe(true);
  });

  it('requires the step range maximum to be at least the minimum', () => {
    expect(errorsFor({ ...DEFAULT_PROFILE, dailyStepsMin: 12000, dailyStepsMax: 10000 })).toEqual({
      dailyStepsMax: 'Must be at least the minimum',
    });
  });

  it('rejects unknown enum values', () => {
    expect(errorsFor({ ...DEFAULT_PROFILE, goal: 'bulk' }).goal).toBeDefined();
  });
});

describe('storedProfileSchema', () => {
  it('requires an ISO updatedAt timestamp', () => {
    expect(storedProfileSchema.safeParse(DEFAULT_PROFILE).success).toBe(false);
    expect(
      storedProfileSchema.safeParse({ ...DEFAULT_PROFILE, updatedAt: new Date().toISOString() })
        .success,
    ).toBe(true);
  });
});

describe('toProfileInput', () => {
  it('strips storage metadata', () => {
    expect(toProfileInput({ ...DEFAULT_PROFILE, updatedAt: '2026-01-01T00:00:00.000Z' })).toEqual(
      DEFAULT_PROFILE,
    );
  });
});
