import type { AppData } from '@/src/types/budget';
import type { ExpenseInput } from '@/src/types/transaction';
import { withTimestamp } from '@/src/utils/data';
import { createId } from '@/src/utils/id';
import { assertNoErrors, expenseFieldErrors, normalizeExpenseInput } from '@/src/utils/validation';

export function addExpense(data: AppData, input: ExpenseInput): AppData {
  assertNoErrors(expenseFieldErrors(input, data.categories));
  const now = new Date().toISOString();
  const transaction = {
    id: createId('txn'),
    ...normalizeExpenseInput(input),
    createdAt: now,
    updatedAt: now,
  };
  return withTimestamp({ ...data, transactions: [...data.transactions, transaction] });
}

export function updateExpense(data: AppData, transactionId: string, input: ExpenseInput): AppData {
  const existing = data.transactions.find((transaction) => transaction.id === transactionId);
  if (!existing) throw new Error('Expense not found.');
  assertNoErrors(expenseFieldErrors(input, data.categories));
  const normalized = normalizeExpenseInput(input);
  return withTimestamp({
    ...data,
    transactions: data.transactions.map((transaction) =>
      transaction.id === transactionId
        ? {
            ...transaction,
            ...normalized,
            updatedAt: new Date().toISOString(),
          }
        : transaction,
    ),
  });
}

export function deleteExpense(data: AppData, transactionId: string): AppData {
  if (!data.transactions.some((transaction) => transaction.id === transactionId)) return data;
  return withTimestamp({
    ...data,
    transactions: data.transactions.filter((transaction) => transaction.id !== transactionId),
  });
}
