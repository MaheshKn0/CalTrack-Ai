import type { Nutrients, ServingUnit } from '@/types/nutrition';

export interface NutrientColumns {
  kcal100: number;
  protein100: number;
  carbs100: number;
  fat100: number;
  fiber100: number;
  sugar100: number | null;
  sodium100: number | null;
}

export function nutrientsFromRow(row: NutrientColumns): Nutrients {
  return {
    calories: row.kcal100,
    protein: row.protein100,
    carbs: row.carbs100,
    fat: row.fat100,
    fiber: row.fiber100,
    sugar: row.sugar100 ?? undefined,
    sodium: row.sodium100 ?? undefined,
  };
}

export function nutrientParams(n: Nutrients): (number | null)[] {
  return [n.calories, n.protein, n.carbs, n.fat, n.fiber, n.sugar ?? null, n.sodium ?? null];
}

export function parseUnits(json: string): ServingUnit[] {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (u): u is ServingUnit =>
        typeof u === 'object' && u != null && typeof u.key === 'string' && typeof u.grams === 'number',
    );
  } catch {
    return [];
  }
}
