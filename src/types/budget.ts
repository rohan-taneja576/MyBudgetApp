import type { Category } from '@/src/types/category';
import type { RecurringExpense } from '@/src/types/recurringExpense';
import type { Transaction } from '@/src/types/transaction';

export type ThemeMode = 'light' | 'dark';

export interface MonthBudgetOverride {
  monthKey: string;
  totalBudget?: number;
  categoryBudgets: Record<string, number>;
}

export interface AppSettings {
  theme: ThemeMode;
  totalMonthlyBudget: number;
  lastBackupAt?: string;
}

export interface AppData {
  version: 1;
  categories: Category[];
  transactions: Transaction[];
  recurringExpenses: RecurringExpense[];
  monthOverrides: MonthBudgetOverride[];
  settings: AppSettings;
  updatedAt: string;
}

export interface MonthCategorySummary {
  category: Category;
  budget: number;
  spent: number;
  remaining: number;
  percent: number;
  transactionCount: number;
}

export interface MonthSummary {
  monthKey: string;
  totalBudget: number;
  totalSpent: number;
  remaining: number;
  allocated: number;
  unallocated: number;
  transactionCount: number;
  categories: MonthCategorySummary[];
  customized: boolean;
  uncategorizedSpent: number;
  uncategorizedCount: number;
}

export type DeleteCategoryAction =
  | { type: 'delete-records' }
  | { type: 'move'; targetCategoryId: string };
