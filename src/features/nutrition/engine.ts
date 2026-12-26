/**
 * Centralised nutrition calculations. Pure functions only, so every screen and
 * the assistant share one source of truth.
 */
import type { ActivityLevel, FitnessGoal, UserProfile } from '@/features/profile';
import type { DailyTargets, Nutrients } from '@/types/nutrition';

/** Standard activity multipliers applied to BMR (FAO/WHO, used with Mifflin-St Jeor). */
export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Goal settings. Protein targets follow ISSN guidance (1.6–2.2 g/kg for people
 * training while in a deficit or building muscle).
 */
export const GOAL_SETTINGS: Record<
  FitnessGoal,
  { calorieAdjustment: number; proteinPerKg: number }
> = {
  lose_fat: { calorieAdjustment: -0.2, proteinPerKg: 1.8 },
  recomposition: { calorieAdjustment: -0.12, proteinPerKg: 1.8 },
  maintain: { calorieAdjustment: 0, proteinPerKg: 1.6 },
  build_muscle: { calorieAdjustment: 0.1, proteinPerKg: 1.8 },
};

export const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 } as const;
/** Fat share of total calories, with a floor of 0.6 g per kg body weight. */
const FAT_SHARE = 0.27;
const MIN_FAT_PER_KG = 0.6;
/** Institute of Medicine adequate intake: 14 g fiber per 1,000 kcal. */
const FIBER_PER_1000_KCAL = 14;
/** Never recommend below these intakes without medical supervision. */
const MIN_CALORIES = { male: 1500, female: 1200 } as const;

type BodyInput = Pick<UserProfile, 'age' | 'gender' | 'heightCm' | 'weightKg'>;

/** Mifflin-St Jeor resting energy expenditure, kcal/day. */
export function calculateBmr({ age, gender, heightCm, weightKg }: BodyInput): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return base + (gender === 'male' ? 5 : -161);
}

export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[activityLevel];
}

export interface TargetBreakdown {
  bmr: number;
  tdee: number;
  activityFactor: number;
  calorieAdjustment: number;
  proteinPerKg: number;
  targets: DailyTargets;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Everything the targets depend on (a saved profile or form values). */
export type TargetInput = Pick<
  UserProfile,
  'age' | 'gender' | 'heightCm' | 'weightKg' | 'activityLevel' | 'goal'
>;

export function calculateRecommendedTargets(profile: TargetInput): TargetBreakdown {
  const bmr = calculateBmr(profile);
  const activityFactor = ACTIVITY_FACTORS[profile.activityLevel];
  const tdee = bmr * activityFactor;
  const { calorieAdjustment, proteinPerKg } = GOAL_SETTINGS[profile.goal];

  const calories = Math.max(
    MIN_CALORIES[profile.gender],
    roundTo(tdee * (1 + calorieAdjustment), 10),
  );
  const protein = Math.round(profile.weightKg * proteinPerKg);
  const fat = Math.round(
    Math.max((calories * FAT_SHARE) / KCAL_PER_GRAM.fat, profile.weightKg * MIN_FAT_PER_KG),
  );
  const carbs = Math.max(
    0,
    Math.round(
      (calories - protein * KCAL_PER_GRAM.protein - fat * KCAL_PER_GRAM.fat) / KCAL_PER_GRAM.carbs,
    ),
  );
  const fiber = Math.round((calories / 1000) * FIBER_PER_1000_KCAL);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    activityFactor,
    calorieAdjustment,
    proteinPerKg,
    targets: { calories, protein, carbs, fat, fiber },
  };
}

/** Daily water goal: 35 ml/kg, 40 ml/kg for active people, rounded to 250 ml. */
export function calculateWaterGoalMl(profile: Pick<UserProfile, 'weightKg' | 'activityLevel'>) {
  const perKg =
    profile.activityLevel === 'active' || profile.activityLevel === 'very_active' ? 40 : 35;
  return Math.max(1500, roundTo(profile.weightKg * perKg, 250));
}

/**
 * Rough energy cost of walking: ~0.0005 kcal per step per kg (≈ 0.04 kcal/step at 80 kg).
 * This is an estimate shown separately; it is never added to the food allowance,
 * because the activity level already accounts for daily movement.
 */
export function estimateStepCalories(steps: number, weightKg: number): number {
  return Math.round(Math.max(0, steps) * weightKg * 0.0005);
}

export const EMPTY_NUTRIENTS: Nutrients = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

/** Nutrients for `grams` of a food given its per-100 g values. */
export function scaleNutrients(per100: Nutrients, grams: number): Nutrients {
  const f = Math.max(0, grams) / 100;
  const scaled: Nutrients = {
    calories: per100.calories * f,
    protein: per100.protein * f,
    carbs: per100.carbs * f,
    fat: per100.fat * f,
    fiber: per100.fiber * f,
  };
  if (per100.sugar != null) scaled.sugar = per100.sugar * f;
  if (per100.sodium != null) scaled.sodium = per100.sodium * f;
  return scaled;
}

/** Per-100 g values from nutrients measured for a known weight. */
export function toPer100(nutrients: Nutrients, grams: number): Nutrients {
  if (grams <= 0) return { ...EMPTY_NUTRIENTS };
  return scaleNutrients(nutrients, (100 / grams) * 100);
}

export function sumNutrients(list: readonly Nutrients[]): Nutrients {
  const total: Nutrients = { ...EMPTY_NUTRIENTS, sugar: 0, sodium: 0 };
  for (const n of list) {
    total.calories += n.calories;
    total.protein += n.protein;
    total.carbs += n.carbs;
    total.fat += n.fat;
    total.fiber += n.fiber;
    total.sugar = (total.sugar ?? 0) + (n.sugar ?? 0);
    total.sodium = (total.sodium ?? 0) + (n.sodium ?? 0);
  }
  return total;
}

export function remainingTargets(targets: DailyTargets, consumed: Nutrients): DailyTargets {
  return {
    calories: targets.calories - consumed.calories,
    protein: targets.protein - consumed.protein,
    carbs: targets.carbs - consumed.carbs,
    fat: targets.fat - consumed.fat,
    fiber: targets.fiber - consumed.fiber,
  };
}

/** 0..1+ progress, safe for zero targets. */
export function progressOf(consumed: number, target: number): number {
  return target > 0 ? Math.max(0, consumed / target) : 0;
}
