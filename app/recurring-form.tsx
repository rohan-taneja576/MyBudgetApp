import { useLocalSearchParams } from 'expo-router';

import { readParam } from '@/src/navigation/routes';
import { RecurringFormScreen } from '@/src/screens/RecurringFormScreen';

export default function RecurringFormRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = readParam(params.id);
  return <RecurringFormScreen key={id ?? 'new'} recurringId={id} />;
}
