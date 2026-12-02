import { useLocalSearchParams } from 'expo-router';

import { readParam } from '@/src/navigation/routes';
import { CategoryDetailScreen } from '@/src/screens/CategoryDetailScreen';

export default function CategoryDetailRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = readParam(params.id) ?? '';
  return <CategoryDetailScreen key={id} categoryId={id} />;
}
