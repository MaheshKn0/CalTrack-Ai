import type { ActivityLevel, FitnessGoal, Gender } from './profile.schema';

export interface Option<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export const GENDER_OPTIONS: readonly Option<Gender>[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export const GOAL_OPTIONS: readonly Option<FitnessGoal>[] = [
  { value: 'lose_fat', label: 'Lose fat', description: 'Bring body fat down steadily' },
  {
    value: 'recomposition',
    label: 'Lose belly fat & build muscle',
    description: 'Trim fat while gaining strength',
  },
  { value: 'maintain', label: 'Maintain', description: 'Hold your weight and build habits' },
  { value: 'build_muscle', label: 'Build muscle', description: 'Gain lean mass with minimal fat' },
];

export const ACTIVITY_OPTIONS: readonly Option<ActivityLevel>[] = [
  { value: 'sedentary', label: 'Sedentary', description: 'Desk work, little exercise' },
  { value: 'light', label: 'Lightly active', description: 'Light exercise 1–3 days a week' },
  { value: 'moderate', label: 'Moderately active', description: 'Exercise 3–5 days a week' },
  { value: 'active', label: 'Active', description: 'Hard exercise 6–7 days a week' },
  {
    value: 'very_active',
    label: 'Very active',
    description: 'Intense daily training or physical work',
  },
];

function labelOf<T extends string>(options: readonly Option<T>[], value: T): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export const getGoalLabel = (goal: FitnessGoal) => labelOf(GOAL_OPTIONS, goal);
export const getActivityLabel = (level: ActivityLevel) => labelOf(ACTIVITY_OPTIONS, level);
export const getGenderLabel = (gender: Gender) => labelOf(GENDER_OPTIONS, gender);
