import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { Chip } from '@/src/components/Chip';
import { ConfirmDialog } from '@/src/components/ConfirmDialog';
import { CustomButton } from '@/src/components/CustomButton';
import { DateField } from '@/src/components/DateField';
import { EmptyState } from '@/src/components/EmptyState';
import { FormScreen } from '@/src/components/FormScreen';
import { ModalHeader } from '@/src/components/ModalHeader';
import { TextField } from '@/src/components/TextField';
import { useBudget } from '@/src/context/BudgetContext';
import { useTheme } from '@/src/context/ThemeContext';
import { goBack, openCategoryForm } from '@/src/navigation/routes';
import { getMonthSummary } from '@/src/utils/calculations';
import { formatINR, parseMoney, sanitizeAmountInput } from '@/src/utils/currency';
import { formatMonthLabel, monthKeyFromDate, toISODate } from '@/src/utils/date';
import { errorMessage } from '@/src/utils/errors';
import { expenseFieldErrors, type FieldErrors } from '@/src/utils/validation';

export function AddExpenseScreen({ transactionId, categoryId, date }: { transactionId?: string; categoryId?: string; date?: string }) {
  const { data, ready, addExpense, updateExpense, deleteExpense } = useBudget();
  const { colors } = useTheme();
  const existing = data.transactions.find((transaction) => transaction.id === transactionId);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expenseDate, setExpenseDate] = useState(toISODate(new Date()));
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!ready || started) return;
    setStarted(true);
    if (existing) {
      setName(existing.name);
      setAmount(String(existing.amount));
      setSelectedCategory(existing.categoryId);
      setExpenseDate(existing.date);
      setNotes(existing.notes);
      return;
    }
    setSelectedCategory(categoryId && data.categories.some((category) => category.id === categoryId) ? categoryId : data.categories[0]?.id ?? '');
    setExpenseDate(date ?? toISODate(new Date()));
  }, [categoryId, data.categories, date, existing, ready, started]);

  const parsedAmount = parseMoney(amount) ?? Number.NaN;
  const preview = useMemo(() => {
    if (!selectedCategory) return null;
    const summary = getMonthSummary(data, monthKeyFromDate(expenseDate));
    const categorySummary = summary.categories.find((item) => item.category.id === selectedCategory);
    if (!categorySummary) return null;
    const sameBucket = existing && existing.categoryId === selectedCategory && monthKeyFromDate(existing.date) === monthKeyFromDate(expenseDate);
    const base = categorySummary.remaining + (sameBucket ? existing.amount : 0);
    return {
      name: categorySummary.category.name,
      after: Number.isFinite(parsedAmount) ? base - parsedAmount : base,
      month: formatMonthLabel(monthKeyFromDate(expenseDate)),
    };
  }, [data, existing, expenseDate, parsedAmount, selectedCategory]);

  if (transactionId && ready && !existing) {
    return (
      <FormScreen>
        <ModalHeader title="Expense" />
        <EmptyState icon="alert-circle-outline" title="Expense not found" message="It may have been deleted." actionLabel="Go back" onAction={goBack} />
      </FormScreen>
    );
  }

  if (data.categories.length === 0) {
    return (
      <FormScreen>
        <ModalHeader title="Add expense" />
        <EmptyState
          icon="shape-outline"
          title="Add a category first"
          message="Expenses belong to a category so the monthly budget can track them."
          actionLabel="Add category"
          onAction={() => openCategoryForm()}
        />
      </FormScreen>
    );
  }

  const save = () => {
    const input = {
      name,
      amount: parseMoney(amount) ?? Number.NaN,
      categoryId: selectedCategory,
      date: expenseDate,
      notes,
    };
    const nextErrors = expenseFieldErrors(input, data.categories);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      if (existing) updateExpense(existing.id, input);
      else addExpense(input);
      goBack();
    } catch (error) {
      setFormError(errorMessage(error, 'Could not save this expense.'));
    }
  };

  return (
    <FormScreen footer={<CustomButton label={existing ? 'Save expense' : 'Add expense'} onPress={save} />}>
      <ModalHeader title={existing ? 'Edit expense' : 'Add expense'} subtitle="Amounts update the month of the expense date." />
      {formError ? <Banner tone="danger" message={formError} /> : null}
      <TextField label="Expense name" value={name} onChangeText={setName} placeholder="Market" error={errors.name} />
      <TextField
        label="Amount"
        value={amount}
        onChangeText={(value) => setAmount(sanitizeAmountInput(value))}
        placeholder="0"
        keyboardType="decimal-pad"
        prefix="₹"
        error={errors.amount}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="label" muted>
          Category
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {data.categories.map((category) => (
            <Chip key={category.id} label={category.name} selected={category.id === selectedCategory} onPress={() => setSelectedCategory(category.id)} />
          ))}
        </View>
        {errors.categoryId ? <AppText variant="caption" color={colors.danger}>{errors.categoryId}</AppText> : null}
        {preview ? (
          <AppText variant="caption" color={preview.after < 0 ? colors.danger : colors.textMuted}>
            {formatINR(preview.after)} left in {preview.name} for {preview.month}
            {Number.isFinite(parsedAmount) ? ' after this expense' : ''}.
          </AppText>
        ) : null}
      </View>
      <DateField label="Expense date" value={expenseDate} onChange={setExpenseDate} error={errors.date} />
      <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline error={errors.notes} />
      {existing ? (
        <CustomButton label="Delete expense" variant="danger" onPress={() => setConfirmDelete(true)} />
      ) : null}
      <ConfirmDialog
        visible={confirmDelete}
        title="Delete expense"
        message={existing ? `Delete ${existing.name} for ${formatINR(existing.amount)}?` : ''}
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (existing) deleteExpense(existing.id);
          setConfirmDelete(false);
          goBack();
        }}
      />
    </FormScreen>
  );
}
