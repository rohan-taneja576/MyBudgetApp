import AsyncStorage from '@react-native-async-storage/async-storage';

import { createInitialData, withoutBuiltInStarter } from '@/src/constants/initialBudget';
import type { AppData } from '@/src/types/budget';
import { sanitizeAppData } from '@/src/utils/sanitize';

export const STORAGE_KEY = '@mybudget/data/v1';

let queue: Promise<void> = Promise.resolve();
let loading: Promise<AppData> | null = null;

export function clearLoadCache(): void {
  loading = null;
}

export function loadAppData(): Promise<AppData> {
  if (!loading) {
    loading = readAppData().catch((error) => {
      loading = null;
      throw error;
    });
  }
  return loading;
}

async function readAppData(): Promise<AppData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = createInitialData();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Saved budget data on this phone could not be read.');
  }

  const data = sanitizeAppData(parsed);
  if (!data) throw new Error('Saved budget data on this phone is incomplete.');

  const next = withoutBuiltInStarter(data);
  if (next !== data) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }
  return data;
}

export function saveAppData(data: AppData): Promise<void> {
  const payload = JSON.stringify(data);
  const run = queue.then(() => AsyncStorage.setItem(STORAGE_KEY, payload));
  queue = run.catch(() => undefined);
  return run;
}
