import type {
  DailyTargets,
  FavoriteFood,
  MealTemplate,
  MealType,
  ReminderSettings,
} from '@/src/types/app';

export const DEFAULT_TARGETS: DailyTargets = {
  calories: 2300,
  protein: 220,
  carbs: 200,
  fat: 70,
  updatedAt: new Date().toISOString(),
};

export const MEAL_TYPES: Array<{ label: string; value: MealType }> = [
  { label: 'Breakfast', value: 'breakfast' },
  { label: 'Lunch', value: 'lunch' },
  { label: 'Dinner', value: 'dinner' },
  { label: 'Snack', value: 'snack' },
  { label: 'Post-workout', value: 'post-workout' },
];

export const REMINDER_TIMES = ['07:30', '08:00', '12:00', '18:00', '20:30', '21:00'];

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  logMealsEnabled: false,
  logMealsTime: '08:00',
  endOfDayEnabled: false,
  endOfDayTime: '20:30',
  notificationIds: {},
  permissionStatus: 'unknown',
};

export const FAVORITE_FOOD_SEEDS: Omit<FavoriteFood, 'id' | 'createdAt'>[] = [
  {
    name: '0% Greek yogurt bowl',
    mealType: 'breakfast',
    calories: 260,
    protein: 30,
    carbs: 24,
    fat: 4,
    notes: 'Add berries and cinnamon for volume.',
  },
  {
    name: 'Chicken rice bowl',
    mealType: 'lunch',
    calories: 540,
    protein: 52,
    carbs: 50,
    fat: 11,
    notes: 'Lean chicken, jasmine rice, vegetables.',
  },
  {
    name: 'Whey shake and banana',
    mealType: 'post-workout',
    calories: 230,
    protein: 28,
    carbs: 27,
    fat: 2,
    notes: 'Fast protein when time is tight.',
  },
  {
    name: 'Egg white scramble',
    mealType: 'dinner',
    calories: 310,
    protein: 40,
    carbs: 10,
    fat: 8,
    notes: 'Add spinach, salsa, and potatoes if carbs are still open.',
  },
];

export const TEMPLATE_SEEDS: Omit<MealTemplate, 'id' | 'createdAt'>[] = [
  {
    name: 'High-protein lunch',
    items: [
      {
        foodName: 'Chicken breast',
        mealType: 'lunch',
        calories: 240,
        protein: 46,
        carbs: 0,
        fat: 5,
      },
      {
        foodName: 'Rice and greens',
        mealType: 'lunch',
        calories: 290,
        protein: 6,
        carbs: 48,
        fat: 5,
        notes: 'Keep oils light if fat is already high.',
      },
    ],
  },
  {
    name: 'Low-calorie protein finish',
    items: [
      {
        foodName: 'Whey isolate shake',
        mealType: 'snack',
        calories: 130,
        protein: 27,
        carbs: 3,
        fat: 1,
      },
      {
        foodName: '0% Greek yogurt',
        mealType: 'snack',
        calories: 100,
        protein: 18,
        carbs: 6,
        fat: 0,
      },
    ],
  },
];
