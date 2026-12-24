import { create } from 'zustand';

import type { FoodCandidate } from '@/types/nutrition';

export interface ManualPrefill {
  name?: string;
  brand?: string;
  barcode?: string;
  servingGrams?: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  /** Where the prefilled values came from, shown to the user. */
  origin?: 'label' | 'openfoodfacts';
}

interface FoodDraftState {
  /** Food shown on the "add food" screen. */
  candidate: FoodCandidate | null;
  /** Values pre-filled on the manual entry screen (e.g. read from a label). */
  manualPrefill: ManualPrefill | null;
  setCandidate: (candidate: FoodCandidate) => void;
  setManualPrefill: (prefill: ManualPrefill | null) => void;
}

/** Hands complex objects between screens without stuffing them into URL params. */
export const useFoodDraftStore = create<FoodDraftState>()((set) => ({
  candidate: null,
  manualPrefill: null,
  setCandidate: (candidate) => set({ candidate }),
  setManualPrefill: (manualPrefill) => set({ manualPrefill }),
}));
