import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AppStorageData } from '@/src/types/app';

const APP_DATA_KEY = 'cutline::app-data';
const SESSION_KEY = 'cutline::session-user';
const API_KEY_PREFIX = 'cutline::openai-key::';

const EMPTY_DATA: AppStorageData = {
  users: [],
  profiles: {},
};

async function readSecure(key: string) {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

async function writeSecure(key: string, value: string) {
  if (Platform.OS === 'web') {
    return AsyncStorage.setItem(key, value);
  }

  return SecureStore.setItemAsync(key, value);
}

async function deleteSecure(key: string) {
  if (Platform.OS === 'web') {
    return AsyncStorage.removeItem(key);
  }

  return SecureStore.deleteItemAsync(key);
}

export async function loadAppData() {
  const raw = await AsyncStorage.getItem(APP_DATA_KEY);
  if (!raw) {
    return EMPTY_DATA;
  }

  try {
    const parsed = JSON.parse(raw) as AppStorageData;
    return {
      users: parsed.users ?? [],
      profiles: parsed.profiles ?? {},
    };
  } catch {
    return EMPTY_DATA;
  }
}

export async function saveAppData(data: AppStorageData) {
  await AsyncStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
}

export async function loadSessionUserId() {
  return readSecure(SESSION_KEY);
}

export async function saveSessionUserId(userId: string) {
  await writeSecure(SESSION_KEY, userId);
}

export async function clearSessionUserId() {
  await deleteSecure(SESSION_KEY);
}

export async function loadCoachApiKey(userId: string) {
  return readSecure(`${API_KEY_PREFIX}${userId}`);
}

export async function saveCoachApiKey(userId: string, apiKey: string) {
  if (!apiKey.trim()) {
    await deleteSecure(`${API_KEY_PREFIX}${userId}`);
    return;
  }

  await writeSecure(`${API_KEY_PREFIX}${userId}`, apiKey.trim());
}
