import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { CategoryCard } from '@/src/components/CategoryCard';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { CustomButton } from '@/src/components/CustomButton';
import { DeleteCategoryDialog } from '@/src/components/DeleteCategoryDialog';
import { EmptyState } from '@/src/components/EmptyState';
import { ExpenseCard } from '@/src/components/ExpenseCard';
import { ModalHeader } from '@/src/components/ModalHeader';
import { MonthSwitcher } from '@/src/components/MonthSwitcher';
import { Screen } from '@/src/components/Screen';
import { useBudget } from '@/src/context/BudgetContext';
import { goBack, openCategoryForm, openExpenseForm } from '@/src/navigation/routes';
import { transactionsForCategory } from '@/src/utils/calculations';
import { formatINR } from '@/src/utils/currency';
import { currentMonthKey, toISODate } from '@/src/utils/date';

export function CategoryDetailScreen({ categoryId }: { categoryId: string }) {
  const { data, summary, viewMonth, setViewMonth, deleteCategory, deleteExpense } = useBudget();
  const category = data.categories.find((item) => item.id === categoryId);
  const item = summary.categories.find((entry) => entry.category.id === categoryId);
  const transactions = category ? transactionsForCategory(data, category.id, viewMonth) : [];
  const transactionCount = data.transactions.filter((transaction) => transaction.categoryId === categoryId).length;
  const recurringCount = data.recurringExpenses.filter((recurring) => recurring.categoryId === categoryId).length;
  const [confirmPlainDelete, setConfirmPlainDelete] = useState(false);
  const [confirmLinkedDelete, setConfirmLinkedDelete] = useState(false);
  const [pendingExpense, setPendingExpense] = useState<string | null>(null);

  if (!category || !item) {
    return (
      <Screen>
        <ModalHeader title="Category" />
        <EmptyState icon="shape-outline" title="Category not found" message="It may have been deleted." actionLabel="Go back" onAction={goBack} />
      </Screen>
    );
  }

  const askDelete = () => {
    if (transactionCount > 0 || recurringCount > 0) setConfirmLinkedDelete(true);
    else setConfirmPlainDelete(true);
  };

  return (
    <Screen>
      <ModalHeader title={category.name} subtitle="Category balance" />
      <MonthSwitcher monthKey={viewMonth} onChange={setViewMonth} tone="surface" />
      <CategoryCard item={item} onPress={() => openCategoryForm(category.id)} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <CustomButton label="Edit" variant="secondary" onPress={() => openCategoryForm(category.id)} />
        </View>
        <View style={{ flex: 1 }}>
          <CustomButton label="Delete" variant="danger" onPress={askDelete} />
        </View>
      </View>
      <CustomButton
        label="Add expense"
        icon="plus"
        onPress={() =>
          openExpenseForm({
            categoryId: category.id,
            date: viewMonth === currentMonthKey() ? toISODate(new Date()) : `${viewMonth}-01`,
          })
        }
      />
      <AppText variant="heading">Expenses</AppText>
      {transactions.length === 0 ? (
        <EmptyState icon="cart-outline" title="No expenses this month" message="Spending from other months stays in those months." />
      ) : (
        transactions.map((transaction) => (
          <ExpenseCard
            key={transaction.id}
            transaction={transaction}
            categoryName={category.name}
            onPress={() => openExpenseForm({ id: transaction.id })}
            onDelete={() => setPendingExpense(transaction.id)}
          />
        ))
      )}
      <ConfirmDialog
        visible={confirmPlainDelete}
        title={`Delete ${category.name}`}
        message="This category has no transactions or recurring expenses."
        confirmLabel="Delete category"
        destructive
        onCancel={() => setConfirmPlainDelete(false)}
        onConfirm={() => {
          deleteCategory(category.id, { type: 'delete-records' });
          setConfirmPlainDelete(false);
          goBack();
        }}
      />
      <DeleteCategoryDialog
        visible={confirmLinkedDelete}
        categoryName={category.name}
        transactionCount={transactionCount}
        recurringCount={recurringCount}
        targets={data.categories.filter((entry) => entry.id !== category.id)}
        onCancel={() => setConfirmLinkedDelete(false)}
        onDeleteRecords={() => {
          deleteCategory(category.id, { type: 'delete-records' });
          setConfirmLinkedDelete(false);
          goBack();
        }}
        onMove={(targetCategoryId) => {
          deleteCategory(category.id, { type: 'move', targetCategoryId });
          setConfirmLinkedDelete(false);
          goBack();
        }}
      />
      <ConfirmDialog
        visible={pendingExpense !== null}
        title="Delete expense"
        message="This removes the expense from its month."
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingExpense(null)}
        onConfirm={() => {
          if (pendingExpense) deleteExpense(pendingExpense);
          setPendingExpense(null);
        }}
      />
    </Screen>
  );
}
