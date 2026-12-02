import type { AppData } from '@/src/types/budget';
import type { Category } from '@/src/types/category';
import type { RecurringExpense } from '@/src/types/recurringExpense';
import type { Transaction } from '@/src/types/transaction';
import { toISODate } from '@/src/utils/date';

export const INITIAL_TOTAL_BUDGET = 100_000;

const SEED_CATEGORIES: Array<Pick<Category, 'id' | 'name' | 'monthlyBudget' | 'icon' | 'color'>> = [
  { id: 'cat_rent', name: 'Rent', monthlyBudget: 23_000, icon: 'home-city-outline', color: '#3E6B54' },
  { id: 'cat_home', name: 'Home', monthlyBudget: 5_000, icon: 'sofa-outline', color: '#6E8B74' },
  { id: 'cat_lic', name: 'LIC', monthlyBudget: 2_858, icon: 'shield-account-outline', color: '#3D5A80' },
  { id: 'cat_health', name: 'Health Insurance', monthlyBudget: 2_083, icon: 'heart-pulse', color: '#9C4A3C' },
  { id: 'cat_mutual', name: 'Mutual Fund', monthlyBudget: 35_000, icon: 'chart-line', color: '#2F6F6A' },
  { id: 'cat_for_me', name: 'For Me', monthlyBudget: 20_000, icon: 'account-outline', color: '#8A6A32' },
];

export function createInitialData(now = new Date()): AppData {
  const timestamp = now.toISOString();
  const today = toISODate(now);
  const monthStart = `${today.slice(0, 7)}-01`;

  const categories: Category[] = SEED_CATEGORIES.map((category) => ({
    ...category,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));

  const transactions: Transaction[] = [
    {
      id: 'txn_market',
      name: 'Market',
      amount: 1_000,
      categoryId: 'cat_for_me',
      date: today,
      notes: '',
      createdAt: new Date(now.getTime() - 60_000).toISOString(),
      updatedAt: new Date(now.getTime() - 60_000).toISOString(),
    },
    {
      id: 'txn_burgers',
      name: 'Burgers',
      amount: 60,
      categoryId: 'cat_for_me',
      date: today,
      notes: '',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];

  const recurringExpenses: RecurringExpense[] = [
    {
      id: 'rec_rent',
      name: 'Rent',
      amount: 23_000,
      categoryId: 'cat_rent',
      frequency: 'monthly',
      startDate: monthStart,
      active: true,
      notes: '',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'rec_lic',
      name: 'LIC',
      amount: 2_858,
      categoryId: 'cat_lic',
      frequency: 'monthly',
      startDate: monthStart,
      active: true,
      notes: '',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: 'rec_health',
      name: 'Health Insurance',
      amount: 2_083,
      categoryId: 'cat_health',
      frequency: 'monthly',
      startDate: monthStart,
      active: true,
      notes: '',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ];

  return {
    version: 1,
    categories,
    transactions,
    recurringExpenses,
    monthOverrides: [],
    settings: {
      theme: 'light',
      totalMonthlyBudget: INITIAL_TOTAL_BUDGET,
    },
    updatedAt: timestamp,
  };
}
