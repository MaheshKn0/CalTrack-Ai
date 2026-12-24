import { useLocalSearchParams } from 'expo-router';

import { isMealType, mealForTime } from '@/constants/meals';
import type { MealType } from '@/types/nutrition';
import { isValidDateKey, todayKey } from '@/utils/date';

/** Reads and validates the `meal` and `date` route params shared by food screens. */
export function useMealDateParams(): { meal: MealType; date: string; barcode?: string } {
  const params = useLocalSearchParams<{ meal?: string; date?: string; barcode?: string }>();
  return {
    meal: isMealType(params.meal) ? params.meal : mealForTime(),
    date: isValidDateKey(params.date) ? params.date : todayKey(),
    barcode: typeof params.barcode === 'string' && /^\d{6,14}$/.test(params.barcode) ? params.barcode : undefined,
  };
}
