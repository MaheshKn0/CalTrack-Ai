import { gramsFor } from '@/features/nutrition/units';
import type { DiaryEntry, FoodCandidate, FoodItem, UnitKey } from '@/types/nutrition';

import type { ParsedFoodQuery } from './parser';

/** Picks the serving for a food from a parsed query ("2 chapathis" -> 2 pieces). */
function resolveServing(food: FoodItem, parsed?: ParsedFoodQuery): { quantity: number; unit: UnitKey } {
  if (!parsed || parsed.quantity == null) {
    return { quantity: food.defaultQuantity, unit: food.defaultUnit };
  }
  const { quantity, unit } = parsed;
  if (unit === 'g' || (unit === 'ml' && food.liquid)) return { quantity, unit };
  if (unit === 'ml') return { quantity, unit: 'g' }; // treat ml of solids as grams
  if (unit && food.units.some((u) => u.key === unit)) return { quantity, unit };
  // Bare counts ("3 eggs") use pieces when available, otherwise the default unit.
  const fallback = food.units.find((u) => u.key === 'piece')?.key ?? food.defaultUnit;
  return { quantity, unit: fallback };
}

export function candidateFromFood(food: FoodItem, parsed?: ParsedFoodQuery): FoodCandidate {
  const { quantity, unit } = resolveServing(food, parsed);
  return {
    name: food.name,
    brand: food.brand,
    foodId: food.id,
    barcode: food.barcode,
    source: food.source,
    isEstimate: false,
    per100: food.per100,
    units: food.units,
    quantity,
    unit,
    liquid: food.liquid,
    density: food.density,
    state: food.state,
  };
}

export function candidateFromEntry(entry: DiaryEntry): FoodCandidate {
  return {
    name: entry.name,
    brand: entry.brand,
    foodId: entry.foodId,
    source: entry.source,
    isEstimate: entry.isEstimate,
    per100: entry.per100,
    units: entry.units,
    quantity: entry.quantity,
    unit: entry.unit,
    liquid: entry.liquid,
    density: entry.density,
  };
}

export function candidateGrams(candidate: Pick<FoodCandidate, 'quantity' | 'unit' | 'units' | 'liquid' | 'density'>): number {
  return gramsFor(candidate.quantity, candidate.unit, candidate) ?? 0;
}
