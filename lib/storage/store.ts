import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  theme: 'luma:theme',
  settings: 'luma:settings',
  history: 'luma:history',
  saved: 'luma:saved',
  subscriptions: 'luma:subscriptions',
  searchHistory: 'luma:search-history',
  downloads: 'luma:downloads',
} as const;

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJSON<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage failures are non-fatal: the UI keeps working with in-memory state.
  }
}

export async function removeKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // ignore
  }
}
