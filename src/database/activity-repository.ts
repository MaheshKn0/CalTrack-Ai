import { getDb } from './db';

export interface DailyActivity {
  date: string;
  steps: number;
  waterMl: number;
}

export interface WeightLog {
  date: string;
  weightKg: number;
}

export async function getActivity(date: string): Promise<DailyActivity> {
  const row = await getDb().getFirstAsync<{ steps: number; water_ml: number }>(
    'SELECT steps, water_ml FROM daily_activity WHERE date = ?',
    [date],
  );
  return { date, steps: row?.steps ?? 0, waterMl: row?.water_ml ?? 0 };
}

export async function listActivityInRange(from: string, to: string): Promise<DailyActivity[]> {
  const rows = await getDb().getAllAsync<{ date: string; steps: number; water_ml: number }>(
    'SELECT date, steps, water_ml FROM daily_activity WHERE date BETWEEN ? AND ? ORDER BY date',
    [from, to],
  );
  return rows.map((r) => ({ date: r.date, steps: r.steps, waterMl: r.water_ml }));
}

export async function setSteps(date: string, steps: number): Promise<void> {
  await getDb().runAsync(
    `INSERT INTO daily_activity (date, steps) VALUES (?, ?)
     ON CONFLICT(date) DO UPDATE SET steps = excluded.steps`,
    [date, Math.max(0, Math.round(steps))],
  );
}

export async function changeWater(date: string, deltaMl: number): Promise<void> {
  await getDb().runAsync(
    `INSERT INTO daily_activity (date, water_ml) VALUES (?, MAX(0, ?))
     ON CONFLICT(date) DO UPDATE SET water_ml = MAX(0, water_ml + ?)`,
    [date, deltaMl, deltaMl],
  );
}

export async function listWeights(): Promise<WeightLog[]> {
  const rows = await getDb().getAllAsync<{ date: string; weight_kg: number }>(
    'SELECT date, weight_kg FROM weight_logs ORDER BY date DESC',
  );
  return rows.map((r) => ({ date: r.date, weightKg: r.weight_kg }));
}

export async function saveWeight(date: string, weightKg: number): Promise<void> {
  await getDb().runAsync(
    `INSERT INTO weight_logs (date, weight_kg, created_at) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET weight_kg = excluded.weight_kg`,
    [date, weightKg, new Date().toISOString()],
  );
}

export async function deleteWeight(date: string): Promise<void> {
  await getDb().runAsync('DELETE FROM weight_logs WHERE date = ?', [date]);
}
