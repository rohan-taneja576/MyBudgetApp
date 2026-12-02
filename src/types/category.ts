export interface Category {
  id: string;
  name: string;
  monthlyBudget: number;
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  monthlyBudget: number;
  icon: string;
  color: string;
}
