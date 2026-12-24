/**
 * Open Food Facts: free, open product database (values transcribed from labels).
 * https://openfoodfacts.github.io/openfoodfacts-server/api/
 */
import { fetchJson, NetworkError } from '@/services/http';
import type { FoodCandidate, Nutrients, ServingUnit } from '@/types/nutrition';

const BASE = 'https://world.openfoodfacts.org';
const HEADERS = { 'User-Agent': 'CalTrackAI/1.0 (personal Android nutrition app)', Accept: 'application/json' };
const FIELDS = 'code,product_name,product_name_en,brands,nutriments,serving_quantity,serving_size,quantity,product_quantity,image_front_small_url';

export interface OffProduct {
  barcode: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  per100: Nutrients;
  /** False when calories or macros are missing on the product page. */
  complete: boolean;
  units: ServingUnit[];
  liquid: boolean;
}

const num = (value: unknown): number | undefined => {
  const n = typeof value === 'string' ? Number.parseFloat(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;
};

function parseProduct(raw: unknown): OffProduct | null {
  if (typeof raw !== 'object' || raw == null) return null;
  const p = raw as Record<string, unknown>;
  const n = (typeof p.nutriments === 'object' && p.nutriments ? p.nutriments : {}) as Record<string, unknown>;
  const name = String(p.product_name_en || p.product_name || '').trim();
  const barcode = String(p.code ?? '').trim();
  if (!name || !barcode) return null;

  const kcal = num(n['energy-kcal_100g']) ?? (num(n.energy_100g) != null ? (num(n.energy_100g) as number) / 4.184 : undefined);
  const sodiumG = num(n.sodium_100g) ?? (num(n.salt_100g) != null ? (num(n.salt_100g) as number) / 2.5 : undefined);
  const protein = num(n.proteins_100g);
  const carbs = num(n.carbohydrates_100g);
  const fat = num(n.fat_100g);

  const servingText = String(p.serving_size ?? '');
  const quantityText = String(p.quantity ?? '');
  const liquid = /ml|\bl\b|litre|liter/i.test(`${servingText} ${quantityText}`);
  const units: ServingUnit[] = [];
  const serving = num(p.serving_quantity);
  if (serving && serving > 0) units.push({ key: 'serving', grams: serving, label: servingText || undefined });
  const pack = num(p.product_quantity);
  if (pack && pack > 0 && pack !== serving) units.push({ key: 'packet', grams: pack, label: quantityText || undefined });

  return {
    barcode,
    name,
    brand: String(p.brands ?? '').split(',')[0]?.trim() || undefined,
    imageUrl: typeof p.image_front_small_url === 'string' ? p.image_front_small_url : undefined,
    per100: {
      calories: kcal ?? 0,
      protein: protein ?? 0,
      carbs: carbs ?? 0,
      fat: fat ?? 0,
      fiber: num(n.fiber_100g) ?? 0,
      sugar: num(n.sugars_100g),
      sodium: sodiumG != null ? sodiumG * 1000 : undefined,
    },
    complete: kcal != null && protein != null && carbs != null && fat != null,
    units,
    liquid,
  };
}

/** Looks up a barcode. Returns null when the product is unknown. */
export async function lookupBarcode(barcode: string): Promise<OffProduct | null> {
  const { status, data } = await fetchJson<{ status?: number; product?: unknown }>(
    `${BASE}/api/v2/product/${encodeURIComponent(barcode)}?fields=${FIELDS}`,
    { headers: HEADERS },
  );
  if (status === 404) return null;
  if (status >= 400) throw new NetworkError('Open Food Facts is not responding. Try again later.', status);
  if (!data || data.status === 0) return null;
  return parseProduct(data.product);
}

/** Full-text product search (Open Food Facts allows ~10 searches per minute). */
export async function searchProducts(query: string): Promise<OffProduct[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '20',
    fields: FIELDS,
  });
  const { status, data } = await fetchJson<{ products?: unknown[] }>(`${BASE}/cgi/search.pl?${params}`, {
    headers: HEADERS,
  });
  if (status === 429) throw new NetworkError('Too many searches. Wait a minute and try again.', status);
  if (status >= 400) throw new NetworkError('Open Food Facts is not responding. Try again later.', status);
  return (data?.products ?? []).map(parseProduct).filter((p): p is OffProduct => p != null && p.complete);
}

export function candidateFromProduct(product: OffProduct): FoodCandidate {
  const serving = product.units.find((u) => u.key === 'serving');
  return {
    name: product.name,
    brand: product.brand,
    barcode: product.barcode,
    source: 'openfoodfacts',
    isEstimate: false,
    per100: product.per100,
    units: product.units,
    quantity: serving ? 1 : 100,
    unit: serving ? 'serving' : product.liquid ? 'ml' : 'g',
    liquid: product.liquid,
  };
}
