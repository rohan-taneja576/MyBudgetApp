import { useLocalSearchParams } from 'expo-router';

import { readParam } from '@/src/navigation/routes';
import { MonthBudgetScreen } from '@/src/screens/MonthBudgetScreen';

export default function MonthBudgetRoute() {
  const params = useLocalSearchParams<{ month?: string | string[] }>();
  const month = readParam(params.month) ?? '';
  return <MonthBudgetScreen key={month} month={month} />;
}
