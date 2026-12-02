import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { CustomButton } from '@/src/components/CustomButton';
import { EmptyState } from '@/src/components/EmptyState';
import { ModalHeader } from '@/src/components/ModalHeader';
import { Screen } from '@/src/components/Screen';
import { Surface } from '@/src/components/Surface';
import { useBudget } from '@/src/context/BudgetContext';
import { openCategoryDetail, openCategoryForm } from '@/src/navigation/routes';
import { formatINR } from '@/src/utils/currency';

export function CategoriesScreen() {
  const { data, summary } = useBudget();
  return (
    <Screen>
      <ModalHeader title="Categories" subtitle="Names and default monthly budgets" />
      {data.categories.length === 0 ? (
        <EmptyState icon="shape-outline" title="No categories" message="Create one to start tracking spending." />
      ) : (
        data.categories.map((category) => {
          const item = summary.categories.find((entry) => entry.category.id === category.id);
          return (
            <Surface key={category.id} onPress={() => openCategoryDetail(category.id)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="body" style={{ fontWeight: '700' }}>
                    {category.name}
                  </AppText>
                  <AppText variant="caption" muted>
                    Default budget {formatINR(category.monthlyBudget)}
                  </AppText>
                </View>
                <AppText variant="caption" muted>
                  {item ? `${formatINR(item.spent)} spent` : ''}
                </AppText>
              </View>
            </Surface>
          );
        })
      )}
      <CustomButton label="Add category" icon="plus" onPress={() => openCategoryForm()} />
    </Screen>
  );
}
