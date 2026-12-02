import { useLocalSearchParams } from 'expo-router';

import { readParam } from '@/src/navigation/routes';
import { AddCategoryScreen } from '@/src/screens/AddCategoryScreen';

export default function CategoryFormRoute() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = readParam(params.id);
  return <AddCategoryScreen key={id ?? 'new'} categoryId={id} />;
}
