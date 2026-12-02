import type { AppData } from '@/src/types/budget';

export function withTimestamp(data: AppData, updatedAt = new Date().toISOString()): AppData {
  return { ...data, updatedAt };
}
