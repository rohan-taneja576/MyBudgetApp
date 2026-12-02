export type RecurringFrequency = 'weekly' | 'monthly' | 'yearly';

export interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  frequency: RecurringFrequency;
  startDate: string;
  endDate?: string;
  active: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringInput {
  name: string;
  amount: number;
  categoryId: string;
  frequency: RecurringFrequency;
  startDate: string;
  endDate?: string;
  active: boolean;
  notes: string;
}
