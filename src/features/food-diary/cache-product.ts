import { saveCustomFood } from '@/database/foods-repository';
import { queryClient, queryKeys } from '@/services/query-client';
import type { FoodCandidate } from '@/types/nutrition';
import { reportError } from '@/utils/errors';

/** Saves an Open Food Facts product locally, so its barcode and search work offline next time. */
export async function cacheProductIfNeeded(candidate: FoodCandidate): Promise<void> {
  if (candidate.source !== 'openfoodfacts' || !candidate.barcode) return;
  try {
    await saveCustomFood({
      name: candidate.name,
      brand: candidate.brand,
      barcode: candidate.barcode,
      origin: 'openfoodfacts',
      per100: candidate.per100,
      units: candidate.units,
      defaultUnit: candidate.unit,
      defaultQuantity: candidate.quantity,
      liquid: candidate.liquid,
    });
    await queryClient.invalidateQueries({ queryKey: queryKeys.customFoods });
  } catch (error) {
    reportError(error, 'Cache product');
  }
}
