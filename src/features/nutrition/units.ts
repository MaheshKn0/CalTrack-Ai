import type { ServingUnit, UnitKey } from '@/types/nutrition';

const UNIT_NAMES: Record<UnitKey, [singular: string, plural: string]> = {
  g: ['g', 'g'],
  ml: ['ml', 'ml'],
  piece: ['piece', 'pieces'],
  cup: ['cup', 'cups'],
  bowl: ['bowl', 'bowls'],
  glass: ['glass', 'glasses'],
  plate: ['plate', 'plates'],
  slice: ['slice', 'slices'],
  tbsp: ['tbsp', 'tbsp'],
  tsp: ['tsp', 'tsp'],
  scoop: ['scoop', 'scoops'],
  handful: ['handful', 'handfuls'],
  serving: ['serving', 'servings'],
  packet: ['packet', 'packets'],
  can: ['can', 'cans'],
};

export function unitName(unit: UnitKey, quantity = 1): string {
  const [singular, plural] = UNIT_NAMES[unit];
  return quantity === 1 ? singular : plural;
}

interface Measurable {
  units: readonly ServingUnit[];
  liquid?: boolean;
  density?: number;
}

/** Grams for a quantity in a unit, or null if the food has no such unit. */
export function gramsFor(quantity: number, unit: UnitKey, food: Measurable): number | null {
  if (!Number.isFinite(quantity) || quantity < 0) return null;
  if (unit === 'g') return quantity;
  if (unit === 'ml') return quantity * (food.density ?? 1);
  const match = food.units.find((u) => u.key === unit);
  return match ? quantity * match.grams : null;
}

/** Units offered in pickers: the food's own units, then g (and ml for liquids). */
export function selectableUnits(food: Measurable): UnitKey[] {
  const keys: UnitKey[] = food.units.map((u) => u.key).filter((k) => k !== 'g' && k !== 'ml');
  if (food.liquid) keys.push('ml');
  keys.push('g');
  return [...new Set(keys)];
}

const trim = (n: number) => (Math.round(n * 100) / 100).toString();

/** "2 pieces (80 g)", "150 g", "250 ml". */
export function formatServing(quantity: number, unit: UnitKey, grams?: number): string {
  const main =
    unit === 'g' || unit === 'ml'
      ? `${trim(quantity)} ${unit}`
      : `${trim(quantity)} ${unitName(unit, quantity)}`;
  if (grams == null || unit === 'g' || unit === 'ml') return main;
  return `${main} (${Math.round(grams)} g)`;
}

/** Sensible step for +/- buttons. */
export function quantityStep(unit: UnitKey): number {
  if (unit === 'g' || unit === 'ml') return 10;
  if (unit === 'tsp' || unit === 'tbsp') return 1;
  return 0.5;
}
