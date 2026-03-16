export type MacroFocus = 'protein' | 'carbs' | 'fat' | 'balanced';

export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'post-workout';

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyTargets extends NutritionTotals {
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface FoodEntry extends NutritionTotals {
  id: string;
  userId: string;
  foodName: string;
  mealType: MealType;
  notes?: string;
  timestamp: string;
  dateKey: string;
}

export interface MealTemplateItem extends NutritionTotals {
  foodName: string;
  mealType: MealType;
  notes?: string;
}

export interface FavoriteFood extends NutritionTotals {
  id: string;
  name: string;
  mealType: MealType;
  notes?: string;
  createdAt: string;
}

export interface MealTemplate {
  id: string;
  name: string;
  items: MealTemplateItem[];
  createdAt: string;
}

export interface DailySummary {
  id: string;
  userId: string;
  dateKey: string;
  totals: NutritionTotals;
  targets: DailyTargets;
  remaining: NutritionTotals;
  proteinGoalHit: boolean;
  calorieGoalHit: boolean;
  coachNote: string;
  createdAt: string;
}

export interface AIRecommendation {
  id: string;
  userId: string;
  dateKey: string;
  message: string;
  focus: MacroFocus;
  source: 'rules' | 'openai';
  remaining: NutritionTotals;
  createdAt: string;
}

export interface ReminderSettings {
  logMealsEnabled: boolean;
  logMealsTime: string;
  endOfDayEnabled: boolean;
  endOfDayTime: string;
  notificationIds: {
    logMeals?: string;
    endOfDay?: string;
  };
  permissionStatus: 'unknown' | 'granted' | 'denied' | 'unsupported';
}

export interface UserProfile {
  targets: DailyTargets;
  foodEntries: FoodEntry[];
  dailySummaries: DailySummary[];
  aiRecommendations: AIRecommendation[];
  reminderSettings: ReminderSettings;
  favoriteFoods: FavoriteFood[];
  mealTemplates: MealTemplate[];
}

export interface AppStorageData {
  users: User[];
  profiles: Record<string, UserProfile>;
}

export interface FoodEntryDraft extends NutritionTotals {
  id?: string;
  foodName: string;
  mealType: MealType;
  notes?: string;
  dateKey: string;
  time: string;
}

export interface CoachPayload {
  userName: string;
  dateKey: string;
  targets: DailyTargets;
  totals: NutritionTotals;
  remaining: NutritionTotals;
  entries: FoodEntry[];
}
