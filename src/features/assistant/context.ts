import { FOOD_DATABASE } from '@/data/foods';
import { getActivity, listWeights } from '@/database/activity-repository';
import { listEntries, listEntriesInRange } from '@/database/diary-repository';
import { listCustomFoods } from '@/database/foods-repository';
import { MEALS } from '@/constants/meals';
import { type DaySummary, entryNutrients, summarizeDay } from '@/features/food-diary/queries';
import { estimateStepCalories, remainingTargets, sumNutrients } from '@/features/nutrition/engine';
import { useTargetsStore } from '@/features/nutrition/targets.store';
import { resolveTargets, type ResolvedTargets } from '@/features/nutrition/use-daily-targets';
import { getActivityLabel, getGoalLabel, type UserProfile, useProfileStore } from '@/features/profile';
import type { FoodItem } from '@/types/nutrition';
import { addDays, todayKey } from '@/utils/date';

export interface AssistantData {
  profile: UserProfile;
  resolved: ResolvedTargets;
  today: DaySummary;
  steps: number;
  burned: number;
  waterMl: number;
  week: { loggedDays: number; avgCalories: number; avgProtein: number };
  latestWeightKg: number;
  foods: readonly FoodItem[];
  hour: number;
}

/** Reads everything the assistant may use, straight from local storage. */
export async function loadAssistantData(): Promise<AssistantData | null> {
  const profile = useProfileStore.getState().profile;
  if (!profile) return null;
  const { mode, custom, waterGoalMl } = useTargetsStore.getState();
  const date = todayKey();
  const [entries, activity, weekEntries, weights, customFoods] = await Promise.all([
    listEntries(date),
    getActivity(date),
    listEntriesInRange(addDays(date, -7), addDays(date, -1)),
    listWeights(),
    listCustomFoods(),
  ]);

  const byDay = new Map<string, number[]>();
  for (const e of weekEntries) {
    const n = entryNutrients(e);
    const day = byDay.get(e.date) ?? [0, 0];
    byDay.set(e.date, [(day[0] ?? 0) + n.calories, (day[1] ?? 0) + n.protein]);
  }
  const days = [...byDay.values()];
  const avg = (i: number) => (days.length ? days.reduce((s, d) => s + (d[i] ?? 0), 0) / days.length : 0);

  return {
    profile,
    resolved: resolveTargets(profile, { mode, custom, waterGoalMl }),
    today: summarizeDay(entries),
    steps: activity.steps,
    burned: estimateStepCalories(activity.steps, profile.weightKg),
    waterMl: activity.waterMl,
    week: { loggedDays: days.length, avgCalories: avg(0), avgProtein: avg(1) },
    latestWeightKg: weights[0]?.weightKg ?? profile.weightKg,
    foods: [...customFoods, ...FOOD_DATABASE],
    hour: new Date().getHours(),
  };
}

const r = (n: number) => Math.round(n);

/** Compact JSON sent to the AI model with each question. */
export function buildContextJson(data: AssistantData): string {
  const { profile, resolved, today } = data;
  const remaining = remainingTargets(resolved.targets, today.totals);
  return JSON.stringify({
    profile: {
      age: profile.age,
      gender: profile.gender,
      heightCm: profile.heightCm,
      weightKg: data.latestWeightKg,
      goal: getGoalLabel(profile.goal),
      activity: getActivityLabel(profile.activityLevel),
      dailyStepsTarget: `${profile.dailyStepsMin}-${profile.dailyStepsMax}`,
    },
    dailyTargets: resolved.targets,
    today: {
      localTime: `${data.hour}:00`,
      consumed: {
        calories: r(today.totals.calories),
        protein: r(today.totals.protein),
        carbs: r(today.totals.carbs),
        fat: r(today.totals.fat),
        fiber: r(today.totals.fiber),
      },
      remaining: {
        calories: r(remaining.calories),
        protein: r(remaining.protein),
        carbs: r(remaining.carbs),
        fat: r(remaining.fat),
        fiber: r(remaining.fiber),
      },
      meals: Object.fromEntries(
        Object.entries(today.byMeal).map(([meal, m]) => [
          MEALS[meal as keyof typeof MEALS].label,
          m.entries.map((e) => {
            const n = entryNutrients(e);
            return `${e.name} ${e.quantity} ${e.unit} (${r(n.calories)} kcal, ${r(n.protein)} g protein)`;
          }),
        ]),
      ),
      steps: data.steps,
      estimatedStepCaloriesNotAddedToAllowance: data.burned,
      waterMl: data.waterMl,
    },
    last7Days: {
      daysLogged: data.week.loggedDays,
      avgCalories: r(data.week.avgCalories),
      avgProtein: r(data.week.avgProtein),
    },
  });
}

export function totalsOf(data: AssistantData) {
  return sumNutrients(data.today.entries.map(entryNutrients));
}
