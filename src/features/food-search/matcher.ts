import type { FoodItem, FoodState } from '@/types/nutrition';

function singularize(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.endsWith('oes')) return word.slice(0, -2);
  if (word.endsWith('ches') || word.endsWith('shes') || word.endsWith('sses')) return word.slice(0, -2);
  if (word.endsWith('ss') || word.endsWith('us')) return word;
  if (word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/** Spelling-tolerant form: chapathi/chapatti -> chapati, idly -> idli, daal -> dal. */
function phonetic(word: string): string {
  return word
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/bh/g, 'b')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/ph/g, 'f')
    .replace(/sh/g, 's')
    .replace(/ee|ea/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/y$/, 'i')
    .replace(/(.)\1+/g, '$1');
}

export function normalizeToken(token: string): string {
  return phonetic(singularize(token.toLowerCase().replace(/[^a-z0-9]/g, '')));
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s,()/-]+/)
    .map(normalizeToken)
    .filter((t) => t.length > 0);
}

function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function tokenScore(query: string, candidate: string): number {
  if (query === candidate) return 1;
  if (query.length >= 3 && candidate.startsWith(query)) return 0.85;
  if (query.length >= 5 && withinOneEdit(query, candidate)) return 0.8;
  return 0;
}

interface IndexedFood {
  food: FoodItem;
  phrases: string[][];
}

const indexCache = new WeakMap<readonly FoodItem[], IndexedFood[]>();

function indexFoods(foods: readonly FoodItem[]): IndexedFood[] {
  let index = indexCache.get(foods);
  if (!index) {
    index = foods.map((food) => ({
      food,
      phrases: [food.name, ...food.aliases, food.brand ? `${food.brand} ${food.name}` : '']
        .filter(Boolean)
        .map(tokenize)
        .filter((p) => p.length > 0),
    }));
    indexCache.set(foods, index);
  }
  return index;
}

export interface FoodMatch {
  food: FoodItem;
  score: number;
}

function scoreFood(queryTokens: string[], state: FoodState | null, entry: IndexedFood): number {
  let best = 0;
  for (const phrase of entry.phrases) {
    let matchedQuery = 0;
    const usedPhrase = new Set<number>();
    for (const q of queryTokens) {
      let bestToken = 0;
      let bestIndex = -1;
      phrase.forEach((p, idx) => {
        const s = tokenScore(q, p);
        if (s > bestToken) {
          bestToken = s;
          bestIndex = idx;
        }
      });
      matchedQuery += bestToken;
      if (bestIndex >= 0) usedPhrase.add(bestIndex);
    }
    const queryCoverage = matchedQuery / queryTokens.length;
    if (queryCoverage < 0.5) continue;
    const phraseCoverage = usedPhrase.size / phrase.length;
    let score = 0.65 * queryCoverage + 0.35 * phraseCoverage;
    if (queryCoverage === 1 && phraseCoverage === 1) score += 0.1;
    best = Math.max(best, score);
  }
  if (best === 0) return 0;

  const foodState = entry.food.state;
  if (state && foodState) best += foodState === state ? 0.12 : -0.3;
  else if (!state && foodState === 'raw') best -= 0.08;
  if (entry.food.source === 'custom') best += 0.04;
  return best;
}

/** Ranks foods for a free-text query; spelling-, plural- and state-aware. */
export function searchFoods(
  text: string,
  foods: readonly FoodItem[],
  options: { state?: FoodState | null; limit?: number } = {},
): FoodMatch[] {
  const queryTokens = tokenize(text);
  if (!queryTokens.length) return [];
  const results: FoodMatch[] = [];
  for (const entry of indexFoods(foods)) {
    const score = scoreFood(queryTokens, options.state ?? null, entry);
    if (score >= 0.45) results.push({ food: entry.food, score });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, options.limit ?? 20);
}
