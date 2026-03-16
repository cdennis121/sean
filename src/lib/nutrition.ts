import type {
  CoachPayload,
  DailySummary,
  DailyTargets,
  FoodEntry,
  MacroFocus,
  NutritionTotals,
} from '@/src/types/app';

export const EMPTY_TOTALS: NutritionTotals = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

const METRIC_TOLERANCE: NutritionTotals = {
  calories: 50,
  protein: 5,
  carbs: 5,
  fat: 4,
};

export function formatNumber(value: number) {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function calculateTotals(entries: FoodEntry[]) {
  return entries.reduce<NutritionTotals>(
    (totals, entry) => ({
      calories: totals.calories + entry.calories,
      protein: totals.protein + entry.protein,
      carbs: totals.carbs + entry.carbs,
      fat: totals.fat + entry.fat,
    }),
    { ...EMPTY_TOTALS }
  );
}

export function calculateRemaining(targets: NutritionTotals, totals: NutritionTotals) {
  return {
    calories: targets.calories - totals.calories,
    protein: targets.protein - totals.protein,
    carbs: targets.carbs - totals.carbs,
    fat: targets.fat - totals.fat,
  };
}

export function progressValue(consumed: number, target: number) {
  if (target <= 0) {
    return 0;
  }

  return clamp(consumed / target, 0, 1.15);
}

export function getMetricStatus(metric: keyof NutritionTotals, remaining: number) {
  const tolerance = METRIC_TOLERANCE[metric];
  if (remaining < -tolerance) {
    return 'over';
  }

  if (Math.abs(remaining) <= tolerance) {
    return 'on target';
  }

  return 'under';
}

export function getEntriesForDate(entries: FoodEntry[], dateKey: string) {
  return entries
    .filter((entry) => entry.dateKey === dateKey)
    .sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime());
}

export function buildSummary(
  userId: string,
  dateKey: string,
  targets: DailyTargets,
  entries: FoodEntry[],
  coachNote: string
): DailySummary {
  const totals = calculateTotals(entries);
  const remaining = calculateRemaining(targets, totals);
  const proteinGoalHit = totals.protein >= targets.protein;
  const calorieGoalHit = Math.abs(remaining.calories) <= METRIC_TOLERANCE.calories;

  return {
    id: `summary_${dateKey}`,
    userId,
    dateKey,
    totals,
    targets,
    remaining,
    proteinGoalHit,
    calorieGoalHit,
    coachNote,
    createdAt: new Date().toISOString(),
  };
}

function getFoodSuggestion(focus: MacroFocus, lowCalorie: boolean) {
  if (focus === 'protein' && lowCalorie) {
    return 'Use egg whites, white fish, shrimp, 0% Greek yogurt, or whey in water.';
  }

  if (focus === 'protein') {
    return 'A lean protein plus a controlled carb works well: chicken and rice, tuna wrap, yogurt and fruit.';
  }

  if (focus === 'carbs') {
    return 'Pair moderate carbs with lean protein: rice, potatoes, oats, fruit, or cereal with a protein source.';
  }

  if (focus === 'fat') {
    return 'Keep the meal compact and add fats deliberately: salmon, whole eggs, avocado, or nut butter.';
  }

  return 'Keep the next meal simple: lean protein, produce, and only the carbs or fats you still need.';
}

export function buildFallbackCoachRecommendation(payload: CoachPayload) {
  const { remaining, totals, targets } = payload;
  const caloriesLow = remaining.calories <= 300;
  let focus: MacroFocus = 'balanced';
  let message = '';

  if (remaining.calories <= 0) {
    focus = remaining.protein > 15 ? 'protein' : 'balanced';
    message =
      remaining.protein > 15
        ? `You are ${Math.abs(Math.round(remaining.calories))} kcal over. If you still want to close the protein gap, keep it ultra-lean tonight. ${getFoodSuggestion(
            'protein',
            true
          )}`
        : `You are ${Math.abs(Math.round(remaining.calories))} kcal over. Stop adding calorie-dense foods tonight and keep anything extra very light.`;
  } else if (remaining.protein >= 35) {
    focus = 'protein';
    message = caloriesLow
      ? `Protein is still the main gap. Keep the last meal lean and low-calorie. ${getFoodSuggestion('protein', true)}`
      : `Protein is the main job now. Aim for 35-50g protein next, keep fats controlled, and use carbs only if you still have room. ${getFoodSuggestion(
          'protein',
          false
        )}`;
  } else if (remaining.carbs >= 40 && totals.protein >= targets.protein * 0.7) {
    focus = 'carbs';
    message = `You have room for carbs and enough calories to use them. Build the next meal around lean protein plus rice, potatoes, oats, or fruit.`;
  } else if (remaining.fat >= 12 && remaining.carbs < 25) {
    focus = 'fat';
    message = `Carbs are mostly covered. Keep the next meal protein-led and use a measured fat source rather than adding more starch.`;
  } else if (remaining.carbs < -20) {
    focus = 'protein';
    message = `Carbs are already high for the day. Keep the next meal protein-heavy and low-carb so you finish closer to target.`;
  } else if (remaining.fat < -8) {
    focus = 'protein';
    message = `Fat is already high. Use leaner choices for the next meal: chicken breast, tuna, shrimp, egg whites, yogurt, or whey.`;
  } else {
    focus = remaining.protein > 20 ? 'protein' : 'balanced';
    message = `You are close. Finish with a simple, measured meal and avoid stacking both carbs and fats together unless both are still clearly open.`;
  }

  return { focus, message };
}

export function buildTomorrowCoachNote(summary: DailySummary) {
  if (!summary.proteinGoalHit) {
    return 'Tomorrow, front-load protein earlier so the evening is not a catch-up job.';
  }

  if (!summary.calorieGoalHit && summary.remaining.calories < 0) {
    return 'Tomorrow, keep one meal lighter and save some calories for the end of the day.';
  }

  if (summary.remaining.carbs < 0) {
    return 'Tomorrow, tighten carb portions at the meal that usually runs high.';
  }

  if (summary.remaining.fat < 0) {
    return 'Tomorrow, use leaner proteins and track oils or sauces more aggressively.';
  }

  return 'Tomorrow, repeat the same structure and keep protein exactly where it is.';
}
