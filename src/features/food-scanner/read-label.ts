import type { ManualPrefill } from '@/features/food-diary/food-draft.store';
import { AiError, getAiProvider, type NutritionLabel } from '@/services/ai';
import { pickImage } from '@/services/camera/image';

/** Converts label values to the per-serving form used by manual entry. */
export function prefillFromLabel(label: NutritionLabel, barcode?: string): ManualPrefill {
  const serving = label.servingSizeGrams > 0 ? label.servingSizeGrams : 100;
  // per100 values are scaled to the serving; per-serving values are used as printed.
  const factor = label.basis === 'per100' ? serving / 100 : 1;
  const round = (n: number) => Math.round(n * factor * 10) / 10;
  return {
    origin: 'label',
    barcode,
    name: label.productName || undefined,
    brand: label.brand || undefined,
    servingGrams: label.basis === 'perServing' && label.servingSizeGrams <= 0 ? undefined : serving,
    calories: round(label.calories),
    protein: round(label.protein),
    carbs: round(label.carbs),
    fat: round(label.fat),
    fiber: round(label.fiber),
    sugar: round(label.sugar),
    sodium: Math.round(label.sodiumMg * factor),
  };
}

/** Opens the camera, reads the nutrition panel with AI and returns form values. */
export async function readLabelWithCamera(barcode?: string): Promise<ManualPrefill | null> {
  const provider = await getAiProvider();
  const image = await pickImage('camera');
  if (!image) return null;
  const label = await provider.readNutritionLabel(image);
  if (!label.found) {
    throw new AiError('No nutrition label could be read. Fill the frame with the label and avoid glare.', 'invalid_response');
  }
  return prefillFromLabel(label, barcode);
}
