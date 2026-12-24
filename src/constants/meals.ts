import type { LucideIcon } from 'lucide-react-native';
import Coffee from 'lucide-react-native/icons/coffee';
import Cookie from 'lucide-react-native/icons/cookie';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';

import { MEAL_TYPES, type MealType } from '@/types/nutrition';

export const MEALS: Record<MealType, { label: string; short: string; icon: LucideIcon }> = {
  breakfast: { label: 'Breakfast', short: 'Breakfast', icon: Coffee },
  lunch: { label: 'Lunch', short: 'Lunch', icon: Sun },
  snacks: { label: 'Evening snacks', short: 'Snacks', icon: Cookie },
  dinner: { label: 'Dinner', short: 'Dinner', icon: Moon },
};

export const MEAL_OPTIONS = MEAL_TYPES.map((value) => ({ value, label: MEALS[value].short }));

export function isMealType(value: unknown): value is MealType {
  return typeof value === 'string' && (MEAL_TYPES as readonly string[]).includes(value);
}

/** Meal that fits the current time of day. */
export function mealForTime(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 19) return 'snacks';
  return 'dinner';
}
