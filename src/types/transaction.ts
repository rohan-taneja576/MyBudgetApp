export interface Transaction {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  date: string;
  notes: string;
  recurringId?: string;
  periodKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseInput {
  name: string;
  amount: number;
  categoryId: string;
  date: string;
  notes: string;
}
