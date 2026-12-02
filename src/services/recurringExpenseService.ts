import type { AppData } from '@/src/types/budget';
import type { RecurringExpense, RecurringFrequency, RecurringInput } from '@/src/types/recurringExpense';
import type { Transaction } from '@/src/types/transaction';
import { withTimestamp } from '@/src/utils/data';
import { addMonthsClamped, addYearsClamped, isoWeekKey, parseISODate, toISODate } from '@/src/utils/date';
import { createId } from '@/src/utils/id';
import { assertNoErrors, normalizeRecurringInput, recurringFieldErrors } from '@/src/utils/validation';

export interface DueOccurrence {
  date: string;
  periodKey: string;
}

export interface GenerateResult {
  data: AppData;
  created: number;
  skipped: number;
}

function periodKeyFor(date: Date, frequency: RecurringFrequency): string {
  if (frequency === 'weekly') return isoWeekKey(date);
  if (frequency === 'yearly') return String(date.getFullYear());
  return toISODate(date).slice(0, 7);
}

export function listDueOccurrences(item: RecurringExpense, todayISO: string): DueOccurrence[] {
  if (!item.active) return [];
  const start = parseISODate(item.startDate);
  const today = parseISODate(todayISO);
  if (Number.isNaN(start.getTime()) || Number.isNaN(today.getTime()) || start > today) return [];

  const end = item.endDate ? parseISODate(item.endDate) : today;
  const limit = end < today ? end : today;
  if (Number.isNaN(limit.getTime()) || start > limit) return [];

  const dates: Date[] = [];
  if (item.frequency === 'weekly') {
    const cursor = new Date(start);
    while (cursor <= limit && dates.length < 600) {
      dates.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 7);
    }
  } else if (item.frequency === 'monthly') {
    for (let index = 0; index < 360; index += 1) {
      const occurrence = addMonthsClamped(start, index);
      if (occurrence > limit) break;
      dates.push(occurrence);
    }
  } else {
    for (let index = 0; index < 80; index += 1) {
      const occurrence = addYearsClamped(start, index);
      if (occurrence > limit) break;
      dates.push(occurrence);
    }
  }

  return dates.map((date) => ({
    date: toISODate(date),
    periodKey: periodKeyFor(date, item.frequency),
  }));
}

export function addRecurring(data: AppData, input: RecurringInput): AppData {
  assertNoErrors(recurringFieldErrors(input, data.categories));
  const now = new Date().toISOString();
  const recurring: RecurringExpense = {
    id: createId('rec'),
    ...normalizeRecurringInput(input),
    createdAt: now,
    updatedAt: now,
  };
  return withTimestamp({ ...data, recurringExpenses: [...data.recurringExpenses, recurring] });
}

export function updateRecurring(data: AppData, recurringId: string, input: RecurringInput): AppData {
  if (!data.recurringExpenses.some((item) => item.id === recurringId)) throw new Error('Recurring expense not found.');
  assertNoErrors(recurringFieldErrors(input, data.categories));
  const normalized = normalizeRecurringInput(input);
  return withTimestamp({
    ...data,
    recurringExpenses: data.recurringExpenses.map((item) =>
      item.id === recurringId ? { ...item, ...normalized, updatedAt: new Date().toISOString() } : item,
    ),
  });
}

export function deleteRecurring(data: AppData, recurringId: string): AppData {
  if (!data.recurringExpenses.some((item) => item.id === recurringId)) return data;
  return withTimestamp({
    ...data,
    recurringExpenses: data.recurringExpenses.filter((item) => item.id !== recurringId),
  });
}

export function generateDueExpenses(data: AppData, today = new Date()): GenerateResult {
  const todayISO = toISODate(today);
  const seen = new Set(
    data.transactions
      .filter((transaction) => transaction.recurringId && transaction.periodKey)
      .map((transaction) => `${transaction.recurringId}:${transaction.periodKey}`),
  );
  const created: Transaction[] = [];
  let skipped = 0;
  const now = new Date().toISOString();

  data.recurringExpenses.forEach((item) => {
    if (!data.categories.some((category) => category.id === item.categoryId)) {
      if (item.active) skipped += 1;
      return;
    }
    listDueOccurrences(item, todayISO).forEach((occurrence) => {
      const key = `${item.id}:${occurrence.periodKey}`;
      if (seen.has(key)) return;
      seen.add(key);
      created.push({
        id: createId('txn'),
        name: item.name,
        amount: item.amount,
        categoryId: item.categoryId,
        date: occurrence.date,
        notes: item.notes,
        recurringId: item.id,
        periodKey: occurrence.periodKey,
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  if (created.length === 0) return { data, created: 0, skipped };
  return {
    data: withTimestamp({ ...data, transactions: [...data.transactions, ...created] }),
    created: created.length,
    skipped,
  };
}
