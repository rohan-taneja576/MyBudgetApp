import { useLocalSearchParams } from 'expo-router';

import { readParam } from '@/src/navigation/routes';
import { AddExpenseScreen } from '@/src/screens/AddExpenseScreen';

export default function ExpenseFormRoute() {
  const params = useLocalSearchParams<{ id?: string | string[]; categoryId?: string | string[]; date?: string | string[] }>();
  const id = readParam(params.id);
  return <AddExpenseScreen key={id ?? 'new'} transactionId={id} categoryId={readParam(params.categoryId)} date={readParam(params.date)} />;
}
