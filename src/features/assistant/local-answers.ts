/**
 * Questions answered from your own data and the food database, with no AI and
 * no internet. Anything not matched here goes to the AI model (if configured).
 */
import { candidateFromFood, candidateGrams } from '@/features/food-search/candidates';
import { searchFoods } from '@/features/food-search/matcher';
import { parseFoodQuery } from '@/features/food-search/parser';
import { remainingTargets, scaleNutrients } from '@/features/nutrition/engine';
import { formatServing } from '@/features/nutrition/units';
import { formatDecimal, formatInteger } from '@/utils/format';

import type { AssistantData } from './context';

type Nutrient = 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber';

const NUTRIENT_WORDS: [RegExp, Nutrient][] = [
  [/\bprotein/, 'protein'],
  [/\bcarb/, 'carbs'],
  [/\bfat\b/, 'fat'],
  [/\bfib(er|re)/, 'fiber'],
  [/\b(calorie|kcal|cal\b)/, 'calories'],
];

const unitOf = (n: Nutrient) => (n === 'calories' ? 'kcal' : 'g');
const fmt = (n: Nutrient, v: number) => (n === 'calories' ? formatInteger(v) : formatDecimal(v));

function nutrientIn(text: string): Nutrient | null {
  for (const [pattern, nutrient] of NUTRIENT_WORDS) if (pattern.test(text)) return nutrient;
  return null;
}

/** "How many calories are in 150g rice?" -> values from the food database. */
function foodLookup(question: string, data: AssistantData): string | null {
  const match = /(?:calories|kcal|protein|carbs|fat|fib(?:er|re)|nutrition|nutrients)\s+(?:are\s+|is\s+)?(?:there\s+)?in\s+(.+?)\??$/.exec(question);
  if (!match?.[1]) return null;
  const parsed = parseFoodQuery(match[1]);
  if (!parsed.length) return null;
  const lines: string[] = [];
  for (const p of parsed) {
    const best = searchFoods(p.text, data.foods, { state: p.state, limit: 1 })[0];
    if (!best) {
      lines.push(`I couldn't find “${p.text}” in the food database.`);
      continue;
    }
    const candidate = candidateFromFood(best.food, p);
    const grams = candidateGrams(candidate);
    const n = scaleNutrients(candidate.per100, grams);
    lines.push(
      `${best.food.name}, ${formatServing(candidate.quantity, candidate.unit, grams)}: ${formatInteger(n.calories)} kcal, ${formatDecimal(n.protein)} g protein, ${formatDecimal(n.carbs)} g carbs, ${formatDecimal(n.fat)} g fat, ${formatDecimal(n.fiber)} g fiber.`,
    );
  }
  return `${lines.join('\n')}\n\nFrom the food database (typical values; recipes vary).`;
}

export function answerLocally(rawQuestion: string, data: AssistantData): string | null {
  const q = rawQuestion.toLowerCase().trim();
  const lookup = foodLookup(q, data);
  if (lookup) return lookup;

  const { targets } = data.resolved;
  const consumed = data.today.totals;
  const remaining = remainingTargets(targets, consumed);
  const nutrient = nutrientIn(q);
  const asksToday = /\btoday\b|so far|\bi('ve| have)?\b|\bmy\b/.test(q);
  if (!nutrient || !asksToday) return null;

  const asksRemaining = /remain|left|more|still|can i (eat|have|consume)|allowed|allowance|how many .* can/.test(q);
  const asksConsumed = /consumed|eaten|had|taken|intake|so far|did i/.test(q);
  const target = targets[nutrient];
  const left = remaining[nutrient];

  if (asksRemaining) {
    if (left <= 0) {
      return `You've reached your ${nutrient} target for today: ${fmt(nutrient, consumed[nutrient])} of ${fmt(nutrient, target)} ${unitOf(nutrient)}${left < 0 ? ` (${fmt(nutrient, -left)} ${unitOf(nutrient)} over)` : ''}.`;
    }
    const extra =
      nutrient === 'calories'
        ? `\n\nSteps burned about ${formatInteger(data.burned)} kcal (estimate). That is not added to your allowance, because your activity level already accounts for daily movement.`
        : '';
    return `You have ${fmt(nutrient, left)} ${unitOf(nutrient)} of ${nutrient} left today (${fmt(nutrient, consumed[nutrient])} of ${fmt(nutrient, target)} ${unitOf(nutrient)} so far).${extra}`;
  }
  if (asksConsumed || /how much|how many/.test(q)) {
    return `Today you've had ${fmt(nutrient, consumed[nutrient])} ${unitOf(nutrient)} of ${nutrient}, out of your ${fmt(nutrient, target)} ${unitOf(nutrient)} target. ${left > 0 ? `${fmt(nutrient, left)} ${unitOf(nutrient)} to go.` : 'Target reached.'}`;
  }
  return null;
}
