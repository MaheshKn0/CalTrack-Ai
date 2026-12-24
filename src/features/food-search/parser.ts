import type { FoodState, UnitKey } from '@/types/nutrition';

export interface ParsedFoodQuery {
  raw: string;
  quantity: number | null;
  unit: UnitKey | null;
  /** Food words with quantity, unit and filler removed. */
  text: string;
  state: FoodState | null;
}

const NUMBER_WORDS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  half: 0.5,
  quarter: 0.25,
  dozen: 12,
};

/** Unit words → [unit, multiplier]. kg and litres convert to g and ml. */
const UNIT_WORDS: Record<string, [UnitKey, number]> = {};
const addUnit = (unit: UnitKey, multiplier: number, words: string[]) => {
  for (const w of words) UNIT_WORDS[w] = [unit, multiplier];
};
addUnit('g', 1, ['g', 'gm', 'gms', 'gram', 'grams', 'gr', 'grm']);
addUnit('g', 1000, ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms']);
addUnit('ml', 1, ['ml', 'mls', 'millilitre', 'milliliter', 'millilitres', 'milliliters']);
addUnit('ml', 1000, ['l', 'ltr', 'litre', 'liter', 'litres', 'liters']);
addUnit('piece', 1, ['piece', 'pieces', 'pc', 'pcs', 'no', 'nos', 'ball', 'balls', 'whole', 'medium', 'large', 'small', 'big']);
addUnit('cup', 1, ['cup', 'cups']);
addUnit('bowl', 1, ['bowl', 'bowls', 'katori', 'katoris', 'katora']);
addUnit('glass', 1, ['glass', 'glasses', 'tumbler']);
addUnit('plate', 1, ['plate', 'plates']);
addUnit('slice', 1, ['slice', 'slices']);
addUnit('tbsp', 1, ['tbsp', 'tbs', 'tablespoon', 'tablespoons', 'spoon', 'spoons']);
addUnit('tsp', 1, ['tsp', 'teaspoon', 'teaspoons']);
addUnit('scoop', 1, ['scoop', 'scoops']);
addUnit('handful', 1, ['handful', 'handfuls', 'fistful']);
addUnit('serving', 1, ['serving', 'servings', 'portion', 'portions']);
addUnit('packet', 1, ['packet', 'packets', 'pack', 'packs', 'sachet', 'pouch']);
addUnit('can', 1, ['can', 'cans', 'tin', 'tins']);

const STATE_WORDS: Record<string, FoodState> = {
  raw: 'raw',
  uncooked: 'raw',
  dry: 'raw',
  fresh: 'raw',
  cooked: 'cooked',
  boiled: 'cooked',
  steamed: 'cooked',
  fried: 'cooked',
  roasted: 'cooked',
  grilled: 'cooked',
  baked: 'cooked',
};
/** State words that only set the state; the others also stay as match words. */
const STATE_ONLY = new Set(['raw', 'uncooked', 'cooked']);

const FILLER = new Set(['of', 'the', 'some', 'my', 'i', 'ate', 'had', 'have', 'eat', 'about', 'around', 'approx', 'approximately', 'x', 'and']);

const FRACTIONS: Record<string, string> = { '½': '0.5', '¼': '0.25', '¾': '0.75', '⅓': '0.33', '⅔': '0.67' };

function parseNumber(token: string): number | null {
  if (/^\d+(\.\d+)?$/.test(token)) return Number(token);
  const frac = /^(\d+)\/(\d+)$/.exec(token);
  if (frac) {
    const d = Number(frac[2]);
    return d ? Number(frac[1]) / d : null;
  }
  return null;
}

function parseSegment(segment: string): ParsedFoodQuery | null {
  let tokens = segment
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9./]/g, ''))
    .filter(Boolean);
  if (!tokens.length) return null;

  // Split attached quantities: "150g" -> "150", "g".
  tokens = tokens.flatMap((t) => {
    const m = /^(\d+(?:\.\d+)?)([a-z]+)$/.exec(t);
    return m && m[1] && m[2] ? [m[1], m[2]] : [t];
  });

  let quantity: number | null = null;
  let unit: UnitKey | null = null;
  const rest: string[] = [];
  let state: FoodState | null = null;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i] as string;
    const num = parseNumber(t);
    const word = NUMBER_WORDS[t];
    // Only treat "a"/"an" as a number at the start of the phrase.
    const isWordNumber = word != null && (!(t === 'a' || t === 'an') || i === 0);
    if (quantity == null && (num != null || isWordNumber)) {
      quantity = num ?? (word as number);
      // "1 and half" / "1 1/2"
      const next = tokens[i + 1];
      const nextNum = next ? parseNumber(next) : null;
      if (nextNum != null && nextNum < 1) {
        quantity += nextNum;
        i++;
      }
      const unitToken = tokens[i + 1];
      const unitMatch = unitToken ? UNIT_WORDS[unitToken] : undefined;
      if (unitMatch) {
        unit = unitMatch[0];
        quantity *= unitMatch[1];
        i++;
      }
      continue;
    }
    // "half cup", "a bowl of" handled above; standalone unit before quantity ("cup rice") is ignored.
    if (STATE_WORDS[t]) {
      state = STATE_WORDS[t] ?? null;
      if (STATE_ONLY.has(t)) continue;
    }
    if (FILLER.has(t)) continue;
    rest.push(t);
  }

  const text = rest.join(' ').trim();
  if (!text) return null;
  return { raw: segment.trim(), quantity, unit, text, state };
}

/**
 * Parses natural language such as "150g cooked rice", "2 chapathis and 1 cup dal",
 * "half bowl curd" or "250ml milk" into one query per food.
 */
export function parseFoodQuery(input: string): ParsedFoodQuery[] {
  let text = input.toLowerCase();
  for (const [symbol, value] of Object.entries(FRACTIONS)) text = text.split(symbol).join(` ${value}`);
  return text
    .split(/\s*(?:,|\+|&|;|\band\b(?!\s+(?:a\s+)?half)|\bwith\b|\n)\s*/)
    .map(parseSegment)
    .filter((q): q is ParsedFoodQuery => q != null);
}
