/** Nutrient amounts. Grams, except calories (kcal) and sodium (mg). */
export interface Nutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar?: number;
  sodium?: number;
}

export interface DailyTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export const MEAL_TYPES = ['breakfast', 'lunch', 'snacks', 'dinner'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export type FoodState = 'raw' | 'cooked';

export type UnitKey =
  | 'g'
  | 'ml'
  | 'piece'
  | 'cup'
  | 'bowl'
  | 'glass'
  | 'plate'
  | 'slice'
  | 'tbsp'
  | 'tsp'
  | 'scoop'
  | 'handful'
  | 'serving'
  | 'packet'
  | 'can';

export interface ServingUnit {
  key: UnitKey;
  grams: number;
  /** Optional description, e.g. "1 medium (118 g)" or an AI portion description. */
  label?: string;
}

export type FoodSource = 'database' | 'custom' | 'openfoodfacts' | 'ai' | 'label' | 'manual';

export type FoodCategory =
  | 'grains'
  | 'breakfast'
  | 'dals'
  | 'curries'
  | 'vegetables'
  | 'fruits'
  | 'dairy'
  | 'eggs'
  | 'meat'
  | 'fish'
  | 'snacks'
  | 'nuts'
  | 'sweets'
  | 'beverages'
  | 'fats'
  | 'packaged'
  | 'other';

export interface FoodItem {
  id: string;
  name: string;
  aliases: string[];
  category: FoodCategory;
  state?: FoodState;
  per100: Nutrients;
  units: ServingUnit[];
  defaultUnit: UnitKey;
  defaultQuantity: number;
  liquid?: boolean;
  /** g per ml, for liquids measured in ml. */
  density?: number;
  source: FoodSource;
  brand?: string;
  barcode?: string;
}

/** A food about to be logged: values plus the chosen serving. */
export interface FoodCandidate {
  name: string;
  brand?: string;
  foodId?: string;
  barcode?: string;
  source: FoodSource;
  /** True when values are estimated (AI photo analysis). */
  isEstimate: boolean;
  per100: Nutrients;
  units: ServingUnit[];
  quantity: number;
  unit: UnitKey;
  liquid?: boolean;
  density?: number;
  state?: FoodState;
}

export interface DiaryEntry {
  id: number;
  date: string;
  meal: MealType;
  name: string;
  brand?: string;
  foodId?: string;
  source: FoodSource;
  isEstimate: boolean;
  quantity: number;
  unit: UnitKey;
  grams: number;
  per100: Nutrients;
  units: ServingUnit[];
  liquid: boolean;
  density?: number;
  createdAt: string;
}

export type NewDiaryEntry = Omit<DiaryEntry, 'id' | 'createdAt'>;
