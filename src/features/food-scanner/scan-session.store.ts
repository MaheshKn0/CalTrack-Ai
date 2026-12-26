import { create } from 'zustand';

import type { FoodCandidate, FoodItem } from '@/types/nutrition';

export interface ReviewItem {
  key: string;
  candidate: FoodCandidate;
  include: boolean;
  confidence?: 'low' | 'medium' | 'high';
  portionDescription?: string;
  /** Closest food in the local database, offered as an alternative to estimated values. */
  dbMatch?: FoodItem;
  usingDbValues?: boolean;
}

/**
 * Items waiting on the review screen before they are added together, e.g. all
 * foods typed in one search ("2 chapathi and 1 cup dal").
 */
interface ScanSessionState {
  status: 'idle' | 'analyzing' | 'ready' | 'error';
  source: 'photo' | 'text';
  imageUri?: string;
  notes?: string;
  error?: string;
  items: ReviewItem[];
  setTextItems: (candidates: FoodCandidate[]) => void;
  updateCandidate: (key: string, patch: Partial<FoodCandidate>) => void;
  toggleItem: (key: string) => void;
  removeItem: (key: string) => void;
  applyDatabaseValues: (key: string) => void;
}

let counter = 0;
const nextKey = () => `item-${Date.now()}-${counter++}`;

export const useScanSessionStore = create<ScanSessionState>()((set) => ({
  status: 'idle',
  source: 'text',
  items: [],

  setTextItems: (candidates) =>
    set({
      status: 'ready',
      source: 'text',
      imageUri: undefined,
      notes: undefined,
      error: undefined,
      items: candidates.map((candidate) => ({ key: nextKey(), include: true, candidate })),
    }),

  updateCandidate: (key, patch) =>
    set((s) => ({
      items: s.items.map((i) =>
        i.key === key ? { ...i, candidate: { ...i.candidate, ...patch } } : i,
      ),
    })),

  toggleItem: (key) =>
    set((s) => ({
      items: s.items.map((i) => (i.key === key ? { ...i, include: !i.include } : i)),
    })),

  removeItem: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),

  /** Swap estimated nutrition values for database values, keeping the portion. */
  applyDatabaseValues: (key) =>
    set((s) => ({
      items: s.items.map((i) => {
        if (i.key !== key || !i.dbMatch) return i;
        const grams =
          i.candidate.unit === 'g' ? i.candidate.quantity : (i.candidate.units[0]?.grams ?? 100);
        return {
          ...i,
          usingDbValues: true,
          candidate: {
            ...i.candidate,
            name: i.dbMatch.name,
            foodId: i.dbMatch.id,
            per100: i.dbMatch.per100,
            units: [...i.candidate.units.filter((u) => u.key === 'serving'), ...i.dbMatch.units],
            quantity: grams,
            unit: 'g',
            liquid: i.dbMatch.liquid,
            density: i.dbMatch.density,
          },
        };
      }),
    })),
}));
