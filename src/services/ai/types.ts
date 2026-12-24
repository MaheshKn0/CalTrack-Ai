import { z } from 'zod';

const nonNegative = z.coerce.number().min(0).catch(0);

export const recognizedFoodSchema = z.object({
  name: z.string().min(1),
  portionDescription: z.string().catch(''),
  grams: z.coerce.number().positive(),
  calories: nonNegative,
  protein: nonNegative,
  carbs: nonNegative,
  fat: nonNegative,
  fiber: nonNegative,
  confidence: z.enum(['low', 'medium', 'high']).catch('medium'),
});

export const foodPhotoResultSchema = z.object({
  isFood: z.boolean().catch(true),
  items: z.array(recognizedFoodSchema).catch([]),
  notes: z.string().catch(''),
});

export const nutritionLabelSchema = z.object({
  found: z.boolean().catch(false),
  productName: z.string().catch(''),
  brand: z.string().catch(''),
  basis: z.enum(['per100', 'perServing']).catch('per100'),
  servingSizeGrams: z.coerce.number().min(0).catch(0),
  calories: nonNegative,
  protein: nonNegative,
  carbs: nonNegative,
  sugar: nonNegative,
  fat: nonNegative,
  fiber: nonNegative,
  sodiumMg: nonNegative,
});

export type RecognizedFood = z.infer<typeof recognizedFoodSchema>;
export type FoodPhotoResult = z.infer<typeof foodPhotoResultSchema>;
export type NutritionLabel = z.infer<typeof nutritionLabelSchema>;

export interface ImageInput {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png';
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Everything the app needs from an AI model. Screens depend on this interface
 * only, so the provider can be swapped without touching UI code.
 */
export interface AiProvider {
  readonly name: string;
  analyzeFoodPhoto(image: ImageInput): Promise<FoodPhotoResult>;
  readNutritionLabel(image: ImageInput): Promise<NutritionLabel>;
  chat(input: { context: string; history: ChatTurn[]; question: string }): Promise<string>;
  ping(): Promise<void>;
}

export class AiError extends Error {
  constructor(
    message: string,
    readonly code: 'not_configured' | 'auth' | 'quota' | 'network' | 'model' | 'invalid_response' | 'unknown',
  ) {
    super(message);
    this.name = 'AiError';
  }
}
