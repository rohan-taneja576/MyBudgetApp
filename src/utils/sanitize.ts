import type { AppData, MonthBudgetOverride, ThemeMode } from '@/src/types/budget';
import type { Category } from '@/src/types/category';
import type { RecurringExpense, RecurringFrequency } from '@/src/types/recurringExpense';
import type { Transaction } from '@/src/types/transaction';
import { roundMoney } from '@/src/utils/currency';
import { isMonthKey, isValidISODate } from '@/src/utils/date';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function asMoney(value: unknown, allowZero: boolean): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value > 100_000_000) return null;
  if (allowZero ? value < 0 : value <= 0) return null;
  return roundMoney(value);
}

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  items.forEach((item) => map.set(item.id, item));
  return [...map.values()];
}

function parseCategory(value: unknown): Category | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const name = asString(value.name);
  const monthlyBudget = asMoney(value.monthlyBudget, true);
  const icon = asString(value.icon);
  const color = typeof value.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(value.color) ? value.color : null;
  const createdAt = asString(value.createdAt) ?? new Date().toISOString();
  const updatedAt = asString(value.updatedAt) ?? createdAt;
  if (!id || !name || monthlyBudget === null || !icon || !color) return null;
  return { id, name: name.trim().slice(0, 40), monthlyBudget, icon, color, createdAt, updatedAt };
}

function parseTransaction(value: unknown): Transaction | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const name = asString(value.name);
  const amount = asMoney(value.amount, false);
  const categoryId = asString(value.categoryId);
  const date = typeof value.date === 'string' && isValidISODate(value.date) ? value.date : null;
  const notes = typeof value.notes === 'string' ? value.notes.trim().slice(0, 400) : '';
  const createdAt = asString(value.createdAt) ?? new Date().toISOString();
  const updatedAt = asString(value.updatedAt) ?? createdAt;
  if (!id || !name || amount === null || !categoryId || !date) return null;
  const transaction: Transaction = {
    id,
    name: name.trim().slice(0, 60),
    amount,
    categoryId,
    date,
    notes,
    createdAt,
    updatedAt,
  };
  if (typeof value.recurringId === 'string' && value.recurringId) transaction.recurringId = value.recurringId;
  if (typeof value.periodKey === 'string' && value.periodKey) transaction.periodKey = value.periodKey;
  return transaction;
}

function parseRecurring(value: unknown): RecurringExpense | null {
  if (!isRecord(value)) return null;
  const id = asString(value.id);
  const name = asString(value.name);
  const amount = asMoney(value.amount, false);
  const categoryId = asString(value.categoryId);
  const frequency = value.frequency;
  const startDate = typeof value.startDate === 'string' && isValidISODate(value.startDate) ? value.startDate : null;
  const notes = typeof value.notes === 'string' ? value.notes.trim().slice(0, 400) : '';
  const createdAt = asString(value.createdAt) ?? new Date().toISOString();
  const updatedAt = asString(value.updatedAt) ?? createdAt;
  if (!id || !name || amount === null || !categoryId || !startDate) return null;
  if (frequency !== 'weekly' && frequency !== 'monthly' && frequency !== 'yearly') return null;
  const recurring: RecurringExpense = {
    id,
    name: name.trim().slice(0, 60),
    amount,
    categoryId,
    frequency: frequency as RecurringFrequency,
    startDate,
    active: value.active !== false,
    notes,
    createdAt,
    updatedAt,
  };
  if (typeof value.endDate === 'string' && isValidISODate(value.endDate) && value.endDate >= startDate) {
    recurring.endDate = value.endDate;
  }
  return recurring;
}

function parseOverride(value: unknown): MonthBudgetOverride | null {
  if (!isRecord(value) || typeof value.monthKey !== 'string' || !isMonthKey(value.monthKey)) return null;
  const categoryBudgets: Record<string, number> = {};
  if (isRecord(value.categoryBudgets)) {
    Object.entries(value.categoryBudgets).forEach(([categoryId, budget]) => {
      const amount = asMoney(budget, true);
      if (amount !== null) categoryBudgets[categoryId] = amount;
    });
  }
  const override: MonthBudgetOverride = { monthKey: value.monthKey, categoryBudgets };
  const total = asMoney(value.totalBudget, true);
  if (total !== null) override.totalBudget = total;
  return override;
}

export function sanitizeAppData(value: unknown): AppData | null {
  if (!isRecord(value)) return null;
  if (!Array.isArray(value.categories) || !Array.isArray(value.transactions) || !isRecord(value.settings)) return null;

  const categories = uniqueById(value.categories.map(parseCategory).filter((item): item is Category => item !== null));
  const transactions = uniqueById(value.transactions.map(parseTransaction).filter((item): item is Transaction => item !== null));
  const recurringSource = Array.isArray(value.recurringExpenses) ? value.recurringExpenses : [];
  const recurringExpenses = uniqueById(recurringSource.map(parseRecurring).filter((item): item is RecurringExpense => item !== null));
  const overrideSource = Array.isArray(value.monthOverrides) ? value.monthOverrides : [];
  const monthOverrides = overrideSource
    .map(parseOverride)
    .filter((item): item is MonthBudgetOverride => item !== null)
    .filter((item, index, all) => all.findIndex((candidate) => candidate.monthKey === item.monthKey) === index);

  const theme: ThemeMode = value.settings.theme === 'dark' ? 'dark' : 'light';
  const totalMonthlyBudget = asMoney(value.settings.totalMonthlyBudget, true);
  if (totalMonthlyBudget === null) return null;

  const settings = {
    theme,
    totalMonthlyBudget,
    ...(typeof value.settings.lastBackupAt === 'string' ? { lastBackupAt: value.settings.lastBackupAt } : {}),
  };

  return {
    version: 1,
    categories,
    transactions,
    recurringExpenses,
    monthOverrides,
    settings,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date().toISOString(),
  };
}
