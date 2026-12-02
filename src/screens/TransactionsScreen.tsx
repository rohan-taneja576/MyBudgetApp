import { useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Chip } from '@/src/components/Chip';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { EmptyState } from '@/src/components/EmptyState';
import { ExpenseCard } from '@/src/components/ExpenseCard';
import { Screen } from '@/src/components/Screen';
import { TextField } from '@/src/components/TextField';
import { useBudget } from '@/src/context/BudgetContext';
import { openExpenseForm } from '@/src/navigation/routes';
import type { Transaction } from '@/src/types/transaction';
import { categoryName, compareTransactions, monthKeysInData } from '@/src/utils/calculations';
import { formatINR } from '@/src/utils/currency';
import { formatMonthLabel, monthKeyFromDate } from '@/src/utils/date';

export function TransactionsScreen() {
  const { data, viewMonth, deleteExpense } = useBudget();
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState(viewMonth);
  const [categoryId, setCategoryId] = useState('all');
  const [pending, setPending] = useState<Transaction | null>(null);

  const months = useMemo(() => monthKeysInData(data, viewMonth), [data, viewMonth]);
  const transactions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.transactions
      .filter((transaction) => (month === 'all' ? true : monthKeyFromDate(transaction.date) === month))
      .filter((transaction) => (categoryId === 'all' ? true : transaction.categoryId === categoryId))
      .filter((transaction) => {
        if (!needle) return true;
        const name = categoryName(data, transaction.categoryId).toLowerCase();
        return transaction.name.toLowerCase().includes(needle) || transaction.notes.toLowerCase().includes(needle) || name.includes(needle);
      })
      .sort(compareTransactions);
  }, [categoryId, data, month, query]);

  const total = transactions.reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <Screen scroll={false} fab>
      <View style={{ paddingHorizontal: 20, paddingBottom: 8, gap: 12 }}>
        <AppText variant="title">Transactions</AppText>
        <TextField label="Search" value={query} onChangeText={setQuery} placeholder="Search by name" autoCapitalize="none" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="All months" selected={month === 'all'} onPress={() => setMonth('all')} />
          {months.map((item) => (
            <Chip key={item} label={formatMonthLabel(item)} selected={month === item} onPress={() => setMonth(item)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="All categories" selected={categoryId === 'all'} onPress={() => setCategoryId('all')} />
          {data.categories.map((category) => (
            <Chip key={category.id} label={category.name} selected={categoryId === category.id} onPress={() => setCategoryId(category.id)} />
          ))}
        </ScrollView>
        <AppText variant="caption" muted>
          {transactions.length} transaction{transactions.length === 1 ? '' : 's'} · {formatINR(total)}
        </AppText>
      </View>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 12, flexGrow: 1 }}
        renderItem={({ item }) => (
          <ExpenseCard
            transaction={item}
            categoryName={categoryName(data, item.categoryId)}
            onPress={() => openExpenseForm({ id: item.id })}
            onDelete={() => setPending(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="magnify"
            title={data.transactions.length === 0 ? 'No expenses yet' : 'Nothing matches'}
            message={
              data.transactions.length === 0
                ? 'Add an expense with the plus button. It will show up here and on the dashboard.'
                : 'Try another search, month, or category.'
            }
          />
        }
      />
      <ConfirmDialog
        visible={pending !== null}
        title="Delete expense"
        message={pending ? `Delete ${pending.name} for ${formatINR(pending.amount)}? This removes it from the month it belongs to.` : ''}
        confirmLabel="Delete"
        destructive
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) deleteExpense(pending.id);
          setPending(null);
        }}
      />
    </Screen>
  );
}
