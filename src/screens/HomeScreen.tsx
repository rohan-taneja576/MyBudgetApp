import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { BudgetCard } from '@/src/components/BudgetCard';
import { CategoryCard } from '@/src/components/CategoryCard';
import { EmptyState } from '@/src/components/EmptyState';
import { Screen } from '@/src/components/Screen';
import { useBudget } from '@/src/context/BudgetContext';
import { openCategoryDetail, openCategoryForm } from '@/src/navigation/routes';

export function HomeScreen() {
  const { summary, setViewMonth, storageError, retrySave } = useBudget();

  return (
    <Screen fab>
      <View style={{ gap: 4 }}>
        <AppText variant="label" muted>
          MyBudget
        </AppText>
        <AppText variant="title">This month</AppText>
      </View>
      {storageError ? <Banner tone="danger" message={storageError} actionLabel="Try saving again" onAction={retrySave} /> : null}
      <BudgetCard summary={summary} onChangeMonth={setViewMonth} />
      {summary.categories.length === 0 && summary.totalBudget === 0 ? (
        <AppText variant="caption" muted>
          Set your monthly total in Manage, then add the categories you spend on.
        </AppText>
      ) : summary.unallocated < 0 ? (
        <Banner tone="warning" message="Allocated category budgets are higher than the total monthly budget." />
      ) : (
        <AppText variant="caption" muted>
          Unallocated money stays separate until you assign it to a category.
        </AppText>
      )}
      <AppText variant="heading">Categories</AppText>
      {summary.categories.length === 0 ? (
        <EmptyState
          icon="shape-outline"
          title="No categories yet"
          message="Add a category to give part of the monthly budget a home."
          actionLabel="Add category"
          onAction={() => openCategoryForm()}
        />
      ) : (
        summary.categories.map((item) => (
          <CategoryCard key={item.category.id} item={item} onPress={() => openCategoryDetail(item.category.id)} />
        ))
      )}
    </Screen>
  );
}
