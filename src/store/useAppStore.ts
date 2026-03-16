import { create } from 'zustand';

import {
  DEFAULT_REMINDER_SETTINGS,
  DEFAULT_TARGETS,
  FAVORITE_FOOD_SEEDS,
  TEMPLATE_SEEDS,
} from '@/src/constants/app';
import { generateCoachRecommendation, generateTomorrowNote } from '@/src/lib/ai';
import { hashPassword, normalizeEmail } from '@/src/lib/auth';
import { buildTimestamp, getDateKey } from '@/src/lib/date';
import { createId } from '@/src/lib/id';
import { syncReminderSettings } from '@/src/lib/reminders';
import {
  buildSummary,
  calculateRemaining,
  calculateTotals,
  getEntriesForDate,
} from '@/src/lib/nutrition';
import {
  clearSessionUserId,
  loadAppData,
  loadCoachApiKey,
  loadSessionUserId,
  saveAppData,
  saveCoachApiKey,
  saveSessionUserId,
} from '@/src/lib/storage';
import type {
  AIRecommendation,
  DailySummary,
  FoodEntry,
  FoodEntryDraft,
  NutritionTotals,
  ReminderSettings,
  User,
  UserProfile,
} from '@/src/types/app';

interface AuthInput {
  email: string;
  password: string;
  name?: string;
}

interface AppStore {
  isHydrated: boolean;
  isCoachLoading: boolean;
  sessionUserId: string | null;
  users: User[];
  profiles: Record<string, UserProfile>;
  openAIApiKey: string;
  hydrate: () => Promise<void>;
  signIn: (input: AuthInput) => Promise<void>;
  signUp: (input: AuthInput) => Promise<void>;
  signOut: () => Promise<void>;
  updateTargets: (targets: NutritionTotals) => Promise<void>;
  upsertFoodEntry: (draft: FoodEntryDraft, options?: { saveAsFavorite?: boolean }) => Promise<FoodEntry>;
  deleteFoodEntry: (entryId: string) => Promise<void>;
  duplicateFoodEntry: (entryId: string, dateKey?: string) => Promise<FoodEntry | null>;
  quickAddFavorite: (favoriteId: string, dateKey?: string) => Promise<FoodEntry | null>;
  applyMealTemplate: (templateId: string, dateKey?: string) => Promise<void>;
  createDailySummary: (dateKey: string) => Promise<DailySummary | null>;
  refreshCoachRecommendation: (dateKey?: string) => Promise<AIRecommendation | null>;
  updateReminderSettings: (patch: Partial<ReminderSettings>) => Promise<void>;
  setCoachApiKey: (apiKey: string) => Promise<void>;
}

function createSeededProfile(): UserProfile {
  return {
    targets: { ...DEFAULT_TARGETS, updatedAt: new Date().toISOString() },
    foodEntries: [],
    dailySummaries: [],
    aiRecommendations: [],
    reminderSettings: { ...DEFAULT_REMINDER_SETTINGS },
    favoriteFoods: FAVORITE_FOOD_SEEDS.map((favorite) => ({
      ...favorite,
      id: createId('favorite'),
      createdAt: new Date().toISOString(),
    })),
    mealTemplates: TEMPLATE_SEEDS.map((template) => ({
      ...template,
      id: createId('template'),
      createdAt: new Date().toISOString(),
    })),
  };
}

function getCurrentProfile(state: Pick<AppStore, 'sessionUserId' | 'profiles'>) {
  return state.sessionUserId ? state.profiles[state.sessionUserId] : undefined;
}

function replaceSummary(summaries: DailySummary[], summary: DailySummary) {
  return [summary, ...summaries.filter((item) => item.dateKey !== summary.dateKey)].sort((left, right) =>
    right.dateKey.localeCompare(left.dateKey)
  );
}

function replaceRecommendation(recommendations: AIRecommendation[], recommendation: AIRecommendation) {
  return [
    recommendation,
    ...recommendations.filter((item) => item.dateKey !== recommendation.dateKey),
  ].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

async function persist(users: User[], profiles: Record<string, UserProfile>) {
  await saveAppData({ users, profiles });
}

export const useAppStore = create<AppStore>((set, get) => ({
  isHydrated: false,
  isCoachLoading: false,
  sessionUserId: null,
  users: [],
  profiles: {},
  openAIApiKey: '',
  hydrate: async () => {
    const [data, sessionUserId] = await Promise.all([loadAppData(), loadSessionUserId()]);
    const validSessionUserId = sessionUserId && data.profiles[sessionUserId] ? sessionUserId : null;
    const openAIApiKey = validSessionUserId ? (await loadCoachApiKey(validSessionUserId)) ?? '' : '';

    set({
      users: data.users,
      profiles: data.profiles,
      sessionUserId: validSessionUserId,
      openAIApiKey,
      isHydrated: true,
    });
  },
  signIn: async ({ email, password }) => {
    const normalizedEmail = normalizeEmail(email);
    const passwordHash = await hashPassword(password);
    const state = get();
    const user = state.users.find(
      (candidate) => candidate.email === normalizedEmail && candidate.passwordHash === passwordHash
    );

    if (!user) {
      throw new Error('Email or password is incorrect.');
    }

    await saveSessionUserId(user.id);
    const openAIApiKey = (await loadCoachApiKey(user.id)) ?? '';
    set({ sessionUserId: user.id, openAIApiKey });
  },
  signUp: async ({ name, email, password }) => {
    const displayName = name?.trim() ?? '';
    if (!displayName) {
      throw new Error('Name is required.');
    }

    const normalizedEmail = normalizeEmail(email);
    const state = get();
    if (state.users.some((user) => user.email === normalizedEmail)) {
      throw new Error('That email is already registered.');
    }

    const user: User = {
      id: createId('user'),
      name: displayName,
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    const users = [...state.users, user];
    const profiles = {
      ...state.profiles,
      [user.id]: createSeededProfile(),
    };

    await persist(users, profiles);
    await saveSessionUserId(user.id);

    set({
      users,
      profiles,
      sessionUserId: user.id,
      openAIApiKey: '',
    });
  },
  signOut: async () => {
    await clearSessionUserId();
    set({ sessionUserId: null, openAIApiKey: '' });
  },
  updateTargets: async (targets) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      return;
    }

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        targets: {
          ...profile.targets,
          ...targets,
          updatedAt: new Date().toISOString(),
        },
      },
    };

    await persist(state.users, profiles);
    set({ profiles });
  },
  upsertFoodEntry: async (draft, options) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      throw new Error('No signed-in user.');
    }

    const timestamp = buildTimestamp(draft.dateKey, draft.time);
    const entry: FoodEntry = {
      id: draft.id ?? createId('entry'),
      userId: sessionUserId,
      foodName: draft.foodName.trim(),
      mealType: draft.mealType,
      calories: Number(draft.calories) || 0,
      protein: Number(draft.protein) || 0,
      carbs: Number(draft.carbs) || 0,
      fat: Number(draft.fat) || 0,
      notes: draft.notes?.trim(),
      dateKey: draft.dateKey,
      timestamp,
    };

    const foodEntries = profile.foodEntries.some((existing) => existing.id === entry.id)
      ? profile.foodEntries.map((existing) => (existing.id === entry.id ? entry : existing))
      : [...profile.foodEntries, entry];

    const favoriteFoods = options?.saveAsFavorite
      ? [
          {
            id: createId('favorite'),
            name: entry.foodName,
            mealType: entry.mealType,
            calories: entry.calories,
            protein: entry.protein,
            carbs: entry.carbs,
            fat: entry.fat,
            notes: entry.notes,
            createdAt: new Date().toISOString(),
          },
          ...profile.favoriteFoods,
        ]
      : profile.favoriteFoods;

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        foodEntries,
        favoriteFoods,
        dailySummaries: profile.dailySummaries.filter((item) => item.dateKey !== entry.dateKey),
      },
    };

    await persist(state.users, profiles);
    set({ profiles });

    await get().refreshCoachRecommendation(entry.dateKey);
    return entry;
  },
  deleteFoodEntry: async (entryId) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      return;
    }

    const entry = profile.foodEntries.find((item) => item.id === entryId);
    if (!entry) {
      return;
    }

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        foodEntries: profile.foodEntries.filter((item) => item.id !== entryId),
        dailySummaries: profile.dailySummaries.filter((item) => item.dateKey !== entry.dateKey),
      },
    };

    await persist(state.users, profiles);
    set({ profiles });
    await get().refreshCoachRecommendation(entry.dateKey);
  },
  duplicateFoodEntry: async (entryId, dateKey = getDateKey()) => {
    const state = get();
    const profile = getCurrentProfile(state);
    if (!profile) {
      return null;
    }

    const entry = profile.foodEntries.find((item) => item.id === entryId);
    if (!entry) {
      return null;
    }

    return get().upsertFoodEntry({
      foodName: entry.foodName,
      mealType: entry.mealType,
      calories: entry.calories,
      protein: entry.protein,
      carbs: entry.carbs,
      fat: entry.fat,
      notes: entry.notes,
      dateKey,
      time: new Date().toTimeString().slice(0, 5),
    });
  },
  quickAddFavorite: async (favoriteId, dateKey = getDateKey()) => {
    const state = get();
    const profile = getCurrentProfile(state);
    if (!profile) {
      return null;
    }

    const favorite = profile.favoriteFoods.find((item) => item.id === favoriteId);
    if (!favorite) {
      return null;
    }

    return get().upsertFoodEntry({
      foodName: favorite.name,
      mealType: favorite.mealType,
      calories: favorite.calories,
      protein: favorite.protein,
      carbs: favorite.carbs,
      fat: favorite.fat,
      notes: favorite.notes,
      dateKey,
      time: new Date().toTimeString().slice(0, 5),
    });
  },
  applyMealTemplate: async (templateId, dateKey = getDateKey()) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      return;
    }

    const template = profile.mealTemplates.find((item) => item.id === templateId);
    if (!template) {
      return;
    }

    const now = new Date();
    const newEntries = template.items.map((item, index) => {
      const time = `${`${now.getHours()}`.padStart(2, '0')}:${`${Math.min(
        59,
        now.getMinutes() + index
      )}`.padStart(2, '0')}`;
      return {
        id: createId('entry'),
        userId: sessionUserId,
        foodName: item.foodName,
        mealType: item.mealType,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        notes: item.notes,
        dateKey,
        timestamp: buildTimestamp(dateKey, time),
      } as FoodEntry;
    });

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        foodEntries: [...profile.foodEntries, ...newEntries],
        dailySummaries: profile.dailySummaries.filter((item) => item.dateKey !== dateKey),
      },
    };

    await persist(state.users, profiles);
    set({ profiles });
    await get().refreshCoachRecommendation(dateKey);
  },
  createDailySummary: async (dateKey) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      return null;
    }

    const entries = getEntriesForDate(profile.foodEntries, dateKey);
    const initialSummary = buildSummary(sessionUserId, dateKey, profile.targets, entries, '');
    const coachNote = await generateTomorrowNote(initialSummary, state.openAIApiKey);
    const summary = {
      ...initialSummary,
      coachNote,
      createdAt: new Date().toISOString(),
    };

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        dailySummaries: replaceSummary(profile.dailySummaries, summary),
      },
    };

    await persist(state.users, profiles);
    set({ profiles });
    return summary;
  },
  refreshCoachRecommendation: async (dateKey = getDateKey()) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    const user = state.users.find((item) => item.id === sessionUserId);
    if (!sessionUserId || !profile || !user) {
      return null;
    }

    set({ isCoachLoading: true });

    try {
      const entries = getEntriesForDate(profile.foodEntries, dateKey);
      const totals = calculateTotals(entries);
      const remaining = calculateRemaining(profile.targets, totals);
      const result = await generateCoachRecommendation(
        {
          userName: user.name,
          dateKey,
          targets: profile.targets,
          totals,
          remaining,
          entries,
        },
        state.openAIApiKey
      );

      const recommendation: AIRecommendation = {
        id: createId('coach'),
        userId: sessionUserId,
        dateKey,
        message: result.message,
        focus: result.focus,
        source: result.source,
        remaining,
        createdAt: new Date().toISOString(),
      };

      const profiles = {
        ...state.profiles,
        [sessionUserId]: {
          ...profile,
          aiRecommendations: replaceRecommendation(profile.aiRecommendations, recommendation),
        },
      };

      await persist(state.users, profiles);
      set({ profiles, isCoachLoading: false });
      return recommendation;
    } catch (error) {
      set({ isCoachLoading: false });
      throw error;
    }
  },
  updateReminderSettings: async (patch) => {
    const state = get();
    const sessionUserId = state.sessionUserId;
    const profile = getCurrentProfile(state);
    if (!sessionUserId || !profile) {
      return;
    }

    const nextSettings = await syncReminderSettings({
      ...profile.reminderSettings,
      ...patch,
      notificationIds: profile.reminderSettings.notificationIds,
    });

    const profiles = {
      ...state.profiles,
      [sessionUserId]: {
        ...profile,
        reminderSettings: nextSettings,
      },
    };

    await persist(state.users, profiles);
    set({ profiles });
  },
  setCoachApiKey: async (apiKey) => {
    const state = get();
    if (!state.sessionUserId) {
      return;
    }

    await saveCoachApiKey(state.sessionUserId, apiKey);
    set({ openAIApiKey: apiKey.trim() });
  },
}));
