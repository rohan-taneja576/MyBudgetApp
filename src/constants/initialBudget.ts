import type { AppData } from "@/src/types/budget";

export const INITIAL_TOTAL_BUDGET = 0;

const BUILT_IN_CATEGORY_IDS = new Set([
  "cat_rent",
  "cat_home",
  "cat_lic",
  "cat_health",
  "cat_mutual",
  "cat_for_me",
]);

const BUILT_IN_TRANSACTION_IDS = new Set(["txn_market", "txn_burgers"]);

const BUILT_IN_RECURRING_IDS = new Set(["rec_rent", "rec_lic", "rec_health"]);

export function createInitialData(now = new Date()): AppData {
  return {
    version: 1,
    categories: [],
    transactions: [],
    recurringExpenses: [],
    monthOverrides: [],
    settings: {
      theme: "light",
      totalMonthlyBudget: INITIAL_TOTAL_BUDGET,
    },
    updatedAt: now.toISOString(),
  };
}

export function isBuiltInStarter(data: AppData): boolean {
  const categories = data.categories.every((category) =>
    BUILT_IN_CATEGORY_IDS.has(category.id),
  );
  const transactions = data.transactions.every((transaction) =>
    BUILT_IN_TRANSACTION_IDS.has(transaction.id),
  );
  const recurring = data.recurringExpenses.every((item) =>
    BUILT_IN_RECURRING_IDS.has(item.id),
  );
  const hasBuiltInRecord =
    data.categories.some((category) => BUILT_IN_CATEGORY_IDS.has(category.id)) ||
    data.transactions.some((transaction) =>
      BUILT_IN_TRANSACTION_IDS.has(transaction.id),
    ) ||
    data.recurringExpenses.some((item) => BUILT_IN_RECURRING_IDS.has(item.id));
  return categories && transactions && recurring && hasBuiltInRecord;
}

export function withoutBuiltInStarter(data: AppData, now = new Date()): AppData {
  if (!isBuiltInStarter(data)) return data;
  const fresh = createInitialData(now);
  return {
    ...fresh,
    settings: {
      ...fresh.settings,
      theme: data.settings.theme,
      ...(data.settings.lastBackupAt
        ? { lastBackupAt: data.settings.lastBackupAt }
        : {}),
    },
  };
}
