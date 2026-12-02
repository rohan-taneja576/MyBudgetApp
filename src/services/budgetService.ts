import type { AppData, DeleteCategoryAction, MonthBudgetOverride, ThemeMode } from '@/src/types/budget';
import type { CategoryInput } from '@/src/types/category';
import { createId } from '@/src/utils/id';
import { withTimestamp } from '@/src/utils/data';
import { isMonthKey } from '@/src/utils/date';
import { roundMoney } from '@/src/utils/currency';
import { assertNoErrors, categoryFieldErrors, normalizeCategoryInput } from '@/src/utils/validation';

export function addCategory(data: AppData, input: CategoryInput): AppData {
  assertNoErrors(categoryFieldErrors(input, data.categories));
  const now = new Date().toISOString();
  const category = {
    id: createId('cat'),
    ...normalizeCategoryInput(input),
    createdAt: now,
    updatedAt: now,
  };
  return withTimestamp({ ...data, categories: [...data.categories, category] });
}

export function updateCategory(data: AppData, categoryId: string, input: CategoryInput): AppData {
  if (!data.categories.some((category) => category.id === categoryId)) throw new Error('Category not found.');
  assertNoErrors(categoryFieldErrors(input, data.categories, categoryId));
  const normalized = normalizeCategoryInput(input);
  return withTimestamp({
    ...data,
    categories: data.categories.map((category) =>
      category.id === categoryId ? { ...category, ...normalized, updatedAt: new Date().toISOString() } : category,
    ),
  });
}

export function deleteCategory(data: AppData, categoryId: string, action: DeleteCategoryAction): AppData {
  if (!data.categories.some((category) => category.id === categoryId)) return data;

  const relatedTransactions = data.transactions.some((transaction) => transaction.categoryId === categoryId);
  const relatedRecurring = data.recurringExpenses.some((item) => item.categoryId === categoryId);
  let transactions = data.transactions;
  let recurringExpenses = data.recurringExpenses;

  if (relatedTransactions || relatedRecurring) {
    if (action.type === 'move') {
      if (action.targetCategoryId === categoryId || !data.categories.some((category) => category.id === action.targetCategoryId)) {
        throw new Error('Choose another category for these records.');
      }
      const now = new Date().toISOString();
      transactions = transactions.map((transaction) =>
        transaction.categoryId === categoryId ? { ...transaction, categoryId: action.targetCategoryId, updatedAt: now } : transaction,
      );
      recurringExpenses = recurringExpenses.map((item) =>
        item.categoryId === categoryId ? { ...item, categoryId: action.targetCategoryId, updatedAt: now } : item,
      );
    } else {
      transactions = transactions.filter((transaction) => transaction.categoryId !== categoryId);
      recurringExpenses = recurringExpenses.filter((item) => item.categoryId !== categoryId);
    }
  }

  const monthOverrides = data.monthOverrides.map((override) => {
    if (!(categoryId in override.categoryBudgets)) return override;
    const categoryBudgets = { ...override.categoryBudgets };
    delete categoryBudgets[categoryId];
    return { ...override, categoryBudgets };
  });

  return withTimestamp({
    ...data,
    categories: data.categories.filter((category) => category.id !== categoryId),
    transactions,
    recurringExpenses,
    monthOverrides,
  });
}

export function setTotalMonthlyBudget(data: AppData, amount: number): AppData {
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000_000) {
    throw new Error('Enter a total budget of zero or more.');
  }
  return withTimestamp({
    ...data,
    settings: { ...data.settings, totalMonthlyBudget: roundMoney(amount) },
  });
}

export function saveMonthOverride(data: AppData, override: MonthBudgetOverride): AppData {
  if (!isMonthKey(override.monthKey)) throw new Error('Choose a valid month.');
  if (typeof override.totalBudget !== 'number' || override.totalBudget < 0) {
    throw new Error('Enter a total budget of zero or more.');
  }
  const categoryBudgets: Record<string, number> = {};
  data.categories.forEach((category) => {
    const amount = override.categoryBudgets[category.id];
    if (typeof amount !== 'number' || amount < 0 || amount > 100_000_000) {
      throw new Error(`Enter a budget of zero or more for ${category.name}.`);
    }
    categoryBudgets[category.id] = roundMoney(amount);
  });
  const next: MonthBudgetOverride = {
    monthKey: override.monthKey,
    totalBudget: roundMoney(override.totalBudget),
    categoryBudgets,
  };
  return withTimestamp({
    ...data,
    monthOverrides: [...data.monthOverrides.filter((item) => item.monthKey !== override.monthKey), next],
  });
}

export function clearMonthOverride(data: AppData, monthKey: string): AppData {
  return withTimestamp({
    ...data,
    monthOverrides: data.monthOverrides.filter((item) => item.monthKey !== monthKey),
  });
}

export function setThemeMode(data: AppData, theme: ThemeMode): AppData {
  if (data.settings.theme === theme) return data;
  return withTimestamp({ ...data, settings: { ...data.settings, theme } });
}
