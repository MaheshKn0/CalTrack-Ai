import type { DiaryEntry, FoodSource, MealType, NewDiaryEntry, UnitKey } from '@/types/nutrition';

import { getDb } from './db';
import { type NutrientColumns, nutrientParams, nutrientsFromRow, parseUnits } from './mappers';

interface EntryRow extends NutrientColumns {
  id: number;
  date: string;
  meal: string;
  name: string;
  brand: string | null;
  food_id: string | null;
  source: string;
  is_estimate: number;
  quantity: number;
  unit: string;
  grams: number;
  units_json: string;
  liquid: number;
  density: number | null;
  created_at: string;
}

function toEntry(row: EntryRow): DiaryEntry {
  return {
    id: row.id,
    date: row.date,
    meal: row.meal as MealType,
    name: row.name,
    brand: row.brand ?? undefined,
    foodId: row.food_id ?? undefined,
    source: row.source as FoodSource,
    isEstimate: row.is_estimate === 1,
    quantity: row.quantity,
    unit: row.unit as UnitKey,
    grams: row.grams,
    per100: nutrientsFromRow(row),
    units: parseUnits(row.units_json),
    liquid: row.liquid === 1,
    density: row.density ?? undefined,
    createdAt: row.created_at,
  };
}

export async function listEntries(date: string): Promise<DiaryEntry[]> {
  const rows = await getDb().getAllAsync<EntryRow>(
    'SELECT * FROM diary_entries WHERE date = ? ORDER BY created_at, id',
    [date],
  );
  return rows.map(toEntry);
}

export async function listEntriesInRange(from: string, to: string): Promise<DiaryEntry[]> {
  const rows = await getDb().getAllAsync<EntryRow>(
    'SELECT * FROM diary_entries WHERE date BETWEEN ? AND ? ORDER BY date, created_at',
    [from, to],
  );
  return rows.map(toEntry);
}

export async function getEntry(id: number): Promise<DiaryEntry | null> {
  const row = await getDb().getFirstAsync<EntryRow>('SELECT * FROM diary_entries WHERE id = ?', [id]);
  return row ? toEntry(row) : null;
}

export async function addEntries(entries: NewDiaryEntry[]): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const e of entries) {
      await db.runAsync(
        `INSERT INTO diary_entries (date, meal, name, brand, food_id, source, is_estimate, quantity, unit, grams,
          kcal100, protein100, carbs100, fat100, fiber100, sugar100, sodium100, units_json, liquid, density, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          e.date,
          e.meal,
          e.name.trim(),
          e.brand ?? null,
          e.foodId ?? null,
          e.source,
          e.isEstimate ? 1 : 0,
          e.quantity,
          e.unit,
          e.grams,
          ...nutrientParams(e.per100),
          JSON.stringify(e.units),
          e.liquid ? 1 : 0,
          e.density ?? null,
          now,
        ],
      );
    }
  });
}

export interface EntryUpdate {
  meal: MealType;
  quantity: number;
  unit: UnitKey;
  grams: number;
  date: string;
}

export async function updateEntry(id: number, update: EntryUpdate): Promise<void> {
  await getDb().runAsync(
    'UPDATE diary_entries SET meal = ?, quantity = ?, unit = ?, grams = ?, date = ? WHERE id = ?',
    [update.meal, update.quantity, update.unit, update.grams, update.date, id],
  );
}

export async function deleteEntry(id: number): Promise<void> {
  await getDb().runAsync('DELETE FROM diary_entries WHERE id = ?', [id]);
}

/** Most recently logged distinct foods, for one-tap re-logging. */
export async function listRecentFoods(limit = 15): Promise<DiaryEntry[]> {
  const rows = await getDb().getAllAsync<EntryRow>(
    `SELECT * FROM diary_entries WHERE id IN (
       SELECT MAX(id) FROM diary_entries GROUP BY lower(name)
     ) ORDER BY id DESC LIMIT ?`,
    [limit],
  );
  return rows.map(toEntry);
}
