import { candidateGrams } from '@/features/food-search/candidates';
import type { FoodCandidate, MealType, NewDiaryEntry } from '@/types/nutrition';

/** Converts a candidate with its chosen serving into a diary row. */
export function entryFromCandidate(candidate: FoodCandidate, meal: MealType, date: string): NewDiaryEntry {
  return {
    date,
    meal,
    name: candidate.name.trim() || 'Food',
    brand: candidate.brand,
    foodId: candidate.foodId,
    source: candidate.source,
    isEstimate: candidate.isEstimate,
    quantity: candidate.quantity,
    unit: candidate.unit,
    grams: candidateGrams(candidate),
    per100: candidate.per100,
    units: candidate.units,
    liquid: !!candidate.liquid,
    density: candidate.density,
  };
}

export function isValidServing(candidate: FoodCandidate): boolean {
  return Number.isFinite(candidate.quantity) && candidate.quantity > 0 && candidateGrams(candidate) > 0;
}
