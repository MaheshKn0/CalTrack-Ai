import type { FoodItem, FoodSource, Nutrients, ServingUnit, UnitKey } from '@/types/nutrition';

import { getDb } from './db';
import { type NutrientColumns, nutrientParams, nutrientsFromRow, parseUnits } from './mappers';

interface CustomFoodRow extends NutrientColumns {
  id: string;
  name: string;
  brand: string | null;
  barcode: string | null;
  source: string;
  units_json: string;
  default_unit: string;
  default_quantity: number;
  liquid: number;
}

function toFood(row: CustomFoodRow): FoodItem {
  return {
    id: row.id,
    name: row.name,
    aliases: [],
    category: 'other',
    per100: nutrientsFromRow(row),
    units: parseUnits(row.units_json),
    defaultUnit: row.default_unit as UnitKey,
    defaultQuantity: row.default_quantity,
    liquid: row.liquid === 1,
    // Saved foods are always the user's own, whatever their origin.
    source: 'custom',
    brand: row.brand ?? undefined,
    barcode: row.barcode ?? undefined,
  };
}

export async function listCustomFoods(): Promise<FoodItem[]> {
  const rows = await getDb().getAllAsync<CustomFoodRow>('SELECT * FROM custom_foods ORDER BY name');
  return rows.map(toFood);
}

/**
 * Foods you created yourself (home-made dishes, manual entries), newest first.
 * Products only cached from Open Food Facts are left out.
 */
export async function listMyFoods(): Promise<FoodItem[]> {
  const rows = await getDb().getAllAsync<CustomFoodRow>(
    "SELECT * FROM custom_foods WHERE source != 'openfoodfacts' ORDER BY updated_at DESC",
  );
  return rows.map(toFood);
}

export async function getCustomFood(id: string): Promise<FoodItem | null> {
  const row = await getDb().getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE id = ?', [id]);
  return row ? toFood(row) : null;
}

export async function findFoodByBarcode(barcode: string): Promise<FoodItem | null> {
  const row = await getDb().getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE barcode = ?', [
    barcode,
  ]);
  return row ? toFood(row) : null;
}

export interface CustomFoodInput {
  /** Set to update an existing food. */
  id?: string;
  name: string;
  brand?: string;
  barcode?: string;
  origin: FoodSource;
  per100: Nutrients;
  units: ServingUnit[];
  defaultUnit: UnitKey;
  defaultQuantity: number;
  liquid?: boolean;
}

/** Inserts or updates a saved food. Foods with a barcode are keyed by it. */
export async function saveCustomFood(input: CustomFoodInput): Promise<string> {
  const id = input.id
    ? input.id
    : input.barcode
    ? `barcode:${input.barcode}`
    : `custom:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const now = new Date().toISOString();
  await getDb().runAsync(
    `INSERT INTO custom_foods (id, name, brand, barcode, source, kcal100, protein100, carbs100, fat100, fiber100,
       sugar100, sodium100, units_json, default_unit, default_quantity, liquid, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, brand = excluded.brand, source = excluded.source,
       kcal100 = excluded.kcal100, protein100 = excluded.protein100, carbs100 = excluded.carbs100,
       fat100 = excluded.fat100, fiber100 = excluded.fiber100, sugar100 = excluded.sugar100,
       sodium100 = excluded.sodium100, units_json = excluded.units_json, default_unit = excluded.default_unit,
       default_quantity = excluded.default_quantity, liquid = excluded.liquid, updated_at = excluded.updated_at`,
    [
      id,
      input.name.trim(),
      input.brand?.trim() || null,
      input.barcode ?? null,
      input.origin,
      ...nutrientParams(input.per100),
      JSON.stringify(input.units),
      input.defaultUnit,
      input.defaultQuantity,
      input.liquid ? 1 : 0,
      now,
      now,
    ],
  );
  return id;
}

export async function deleteCustomFood(id: string): Promise<void> {
  await getDb().runAsync('DELETE FROM custom_foods WHERE id = ?', [id]);
}
