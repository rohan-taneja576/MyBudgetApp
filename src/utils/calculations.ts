import type { AppData, MonthBudgetOverride, MonthSummary } from '@/src/types/budget';
import type { Category } from '@/src/types/category';
import { roundMoney } from '@/src/utils/currency';
import { monthKeyFromDate } from '@/src/utils/date';

export function findMonthOverride(data: AppData, monthKey: string): MonthBudgetOverride | undefined {
  return data.monthOverrides.find((item) => item.monthKey === monthKey);
}

export function categoryBudgetForMonth(category: Category, override?: MonthBudgetOverride): number {
  const custom = override?.categoryBudgets[category.id];
  if (typeof custom === 'number' && Number.isFinite(custom) && custom >= 0) return custom;
  return category.monthlyBudget;
}

export function totalBudgetForMonth(data: AppData, override?: MonthBudgetOverride): number {
  if (typeof override?.totalBudget === 'number' && Number.isFinite(override.totalBudget) && override.totalBudget >= 0) {
    return override.totalBudget;
  }
  return data.settings.totalMonthlyBudget;
}

export function spentAmount(amounts: number[]): number {
  return roundMoney(amounts.reduce((sum, amount) => sum + amount, 0));
}

export function getMonthSummary(data: AppData, monthKey: string): MonthSummary {
  const override = findMonthOverride(data, monthKey);
  const totalBudget = totalBudgetForMonth(data, override);
  const monthTransactions = data.transactions.filter((transaction) => monthKeyFromDate(transaction.date) === monthKey);
  const categoryIds = new Set(data.categories.map((category) => category.id));

  const categories = data.categories.map((category) => {
    const budget = categoryBudgetForMonth(category, override);
    const related = monthTransactions.filter((transaction) => transaction.categoryId === category.id);
    const spent = spentAmount(related.map((transaction) => transaction.amount));
    const remaining = roundMoney(budget - spent);
    const percent = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0;
    return {
      category,
      budget,
      spent,
      remaining,
      percent,
      transactionCount: related.length,
    };
  });

  const uncategorized = monthTransactions.filter((transaction) => !categoryIds.has(transaction.categoryId));
  const allocated = spentAmount(categories.map((item) => item.budget));
  const totalSpent = spentAmount(monthTransactions.map((transaction) => transaction.amount));

  return {
    monthKey,
    totalBudget,
    totalSpent,
    remaining: roundMoney(totalBudget - totalSpent),
    allocated,
    unallocated: roundMoney(totalBudget - allocated),
    transactionCount: monthTransactions.length,
    categories,
    customized: Boolean(override),
    uncategorizedSpent: spentAmount(uncategorized.map((transaction) => transaction.amount)),
    uncategorizedCount: uncategorized.length,
  };
}

export function categoryName(data: AppData, categoryId: string): string {
  return data.categories.find((category) => category.id === categoryId)?.name ?? 'Unknown category';
}

export function transactionsForCategory(data: AppData, categoryId: string, monthKey?: string) {
  return data.transactions
    .filter((transaction) => transaction.categoryId === categoryId)
    .filter((transaction) => (monthKey ? monthKeyFromDate(transaction.date) === monthKey : true))
    .sort(compareTransactions);
}

export function compareTransactions(left: { date: string; createdAt: string }, right: { date: string; createdAt: string }) {
  if (left.date !== right.date) return right.date.localeCompare(left.date);
  return right.createdAt.localeCompare(left.createdAt);
}

export function monthKeysInData(data: AppData, includeMonth: string): string[] {
  const months = new Set<string>([includeMonth]);
  data.transactions.forEach((transaction) => months.add(monthKeyFromDate(transaction.date)));
  return [...months].sort((left, right) => right.localeCompare(left));
}
