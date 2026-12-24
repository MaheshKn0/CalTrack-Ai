import { create } from 'zustand';

import { searchFoods } from '@/features/food-search/matcher';
import { toPer100 } from '@/features/nutrition/engine';
import { getAiProvider, type RecognizedFood } from '@/services/ai';
import type { PickedImage } from '@/services/camera/image';
import type { FoodCandidate, FoodItem } from '@/types/nutrition';
import { reportError, toErrorMessage } from '@/utils/errors';

export interface ReviewItem {
  key: string;
  candidate: FoodCandidate;
  include: boolean;
  confidence?: RecognizedFood['confidence'];
  portionDescription?: string;
  /** Closest food in the local database, offered as an alternative to AI values. */
  dbMatch?: FoodItem;
  usingDbValues?: boolean;
}

interface ScanSessionState {
  status: 'idle' | 'analyzing' | 'ready' | 'error';
  source: 'photo' | 'text';
  imageUri?: string;
  notes?: string;
  error?: string;
  items: ReviewItem[];
  requestId: number;
  analyzePhoto: (image: PickedImage, foods: readonly FoodItem[]) => Promise<void>;
  setTextItems: (candidates: FoodCandidate[]) => void;
  updateCandidate: (key: string, patch: Partial<FoodCandidate>) => void;
  toggleItem: (key: string) => void;
  removeItem: (key: string) => void;
  applyDatabaseValues: (key: string) => void;
}

let counter = 0;
const nextKey = () => `item-${Date.now()}-${counter++}`;

function itemFromRecognized(food: RecognizedFood, foods: readonly FoodItem[]): ReviewItem {
  const grams = Math.round(food.grams);
  const best = searchFoods(food.name, foods, { limit: 1 })[0];
  return {
    key: nextKey(),
    include: true,
    confidence: food.confidence,
    portionDescription: food.portionDescription,
    dbMatch: best && best.score >= 0.8 ? best.food : undefined,
    candidate: {
      name: food.name,
      source: 'ai',
      isEstimate: true,
      per100: toPer100(
        { calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat, fiber: food.fiber },
        grams,
      ),
      units: [{ key: 'serving', grams, label: food.portionDescription || undefined }],
      quantity: grams,
      unit: 'g',
    },
  };
}

export const useScanSessionStore = create<ScanSessionState>()((set, get) => ({
  status: 'idle',
  source: 'photo',
  items: [],
  requestId: 0,

  analyzePhoto: async (image, foods) => {
    const requestId = get().requestId + 1;
    set({ status: 'analyzing', source: 'photo', imageUri: image.uri, items: [], error: undefined, notes: undefined, requestId });
    try {
      const provider = await getAiProvider();
      const result = await provider.analyzeFoodPhoto(image);
      if (get().requestId !== requestId) return;
      if (!result.isFood || result.items.length === 0) {
        set({ status: 'error', error: 'No food was recognised in this photo. Try a clearer, closer shot.' });
        return;
      }
      set({ status: 'ready', items: result.items.map((f) => itemFromRecognized(f, foods)), notes: result.notes });
    } catch (error) {
      if (get().requestId !== requestId) return;
      reportError(error, 'Food photo analysis');
      set({ status: 'error', error: toErrorMessage(error) });
    }
  },

  setTextItems: (candidates) =>
    set((s) => ({
      status: 'ready',
      source: 'text',
      imageUri: undefined,
      notes: undefined,
      error: undefined,
      requestId: s.requestId + 1,
      items: candidates.map((candidate) => ({ key: nextKey(), include: true, candidate })),
    })),

  updateCandidate: (key, patch) =>
    set((s) => ({
      items: s.items.map((i) => (i.key === key ? { ...i, candidate: { ...i.candidate, ...patch } } : i)),
    })),

  toggleItem: (key) =>
    set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, include: !i.include } : i)) })),

  removeItem: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),

  /** Swap AI nutrition values for database values, keeping the estimated portion. */
  applyDatabaseValues: (key) =>
    set((s) => ({
      items: s.items.map((i) => {
        if (i.key !== key || !i.dbMatch) return i;
        const grams = i.candidate.unit === 'g' ? i.candidate.quantity : (i.candidate.units[0]?.grams ?? 100);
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
