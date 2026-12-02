import type { Category, CategoryInput } from '@/src/types/category';
import type { ExpenseInput } from '@/src/types/transaction';
import type { RecurringFrequency, RecurringInput } from '@/src/types/recurringExpense';
import { MAX_MONEY, roundMoney } from '@/src/utils/currency';
import { isValidISODate } from '@/src/utils/date';

export type FieldErrors = Record<string, string>;

const FREQUENCIES: RecurringFrequency[] = ['weekly', 'monthly', 'yearly'];

function moneyError(value: number, label: string, allowZero: boolean): string | null {
  if (!Number.isFinite(value)) return `Enter ${label}.`;
  if (value > MAX_MONEY) return 'Enter a smaller amount.';
  if (allowZero ? value < 0 : value <= 0) {
    return allowZero ? 'Enter a budget of zero or more.' : 'Amount must be greater than zero.';
  }
  return null;
}

export function categoryFieldErrors(
  input: CategoryInput,
  categories: Category[],
  ignoreId?: string,
): FieldErrors {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = 'Enter a category name.';
  else if (name.length > 40) errors.name = 'Use a category name under 40 characters.';
  else if (categories.some((category) => category.id !== ignoreId && category.name.trim().toLowerCase() === name.toLowerCase())) {
    errors.name = 'A category with this name already exists.';
  }

  const budgetError = moneyError(input.monthlyBudget, 'a monthly budget', true);
  if (budgetError) errors.monthlyBudget = budgetError;
  if (!input.icon.trim()) errors.icon = 'Choose a category icon.';
  if (!/^#[0-9A-Fa-f]{6}$/.test(input.color)) errors.color = 'Choose a category color.';
  return errors;
}

export function normalizeCategoryInput(input: CategoryInput): CategoryInput {
  return {
    name: input.name.trim(),
    monthlyBudget: roundMoney(input.monthlyBudget),
    icon: input.icon.trim(),
    color: input.color,
  };
}

export function expenseFieldErrors(input: ExpenseInput, categories: Category[]): FieldErrors {
  const errors: FieldErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = 'Enter an expense name.';
  else if (name.length > 60) errors.name = 'Use a name under 60 characters.';

  const amountError = moneyError(input.amount, 'an amount', false);
  if (amountError) errors.amount = amountError;

  if (!input.categoryId || !categories.some((category) => category.id === input.categoryId)) {
    errors.categoryId = 'Choose a category.';
  }
  if (!isValidISODate(input.date)) errors.date = 'Choose a valid date.';
  if (input.notes.trim().length > 400) errors.notes = 'Keep notes under 400 characters.';
  return errors;
}

export function normalizeExpenseInput(input: ExpenseInput): ExpenseInput {
  return {
    name: input.name.trim(),
    amount: roundMoney(input.amount),
    categoryId: input.categoryId,
    date: input.date,
    notes: input.notes.trim(),
  };
}

export function recurringFieldErrors(input: RecurringInput, categories: Category[]): FieldErrors {
  const errors = expenseFieldErrors(
    {
      name: input.name,
      amount: input.amount,
      categoryId: input.categoryId,
      date: input.startDate,
      notes: input.notes,
    },
    categories,
  );
  if (errors.date) {
    errors.startDate = 'Choose a valid start date.';
    delete errors.date;
  }
  if (!FREQUENCIES.includes(input.frequency)) errors.frequency = 'Choose how often this expense repeats.';
  if (input.endDate) {
    if (!isValidISODate(input.endDate)) errors.endDate = 'Choose a valid end date.';
    else if (isValidISODate(input.startDate) && input.endDate < input.startDate) {
      errors.endDate = 'End date must be on or after the start date.';
    }
  }
  return errors;
}

export function normalizeRecurringInput(input: RecurringInput): RecurringInput {
  const expense = normalizeExpenseInput({
    name: input.name,
    amount: input.amount,
    categoryId: input.categoryId,
    date: input.startDate,
    notes: input.notes,
  });
  return {
    name: expense.name,
    amount: expense.amount,
    categoryId: expense.categoryId,
    frequency: input.frequency,
    startDate: expense.date,
    endDate: input.endDate || undefined,
    active: input.active,
    notes: expense.notes,
  };
}

export function firstFieldError(errors: FieldErrors): string | null {
  return Object.values(errors)[0] ?? null;
}

export function assertNoErrors(errors: FieldErrors): void {
  const message = firstFieldError(errors);
  if (message) throw new Error(message);
}
