import { useState } from 'react';
import { Switch, View } from 'react-native';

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
import { goBack } from '@/src/navigation/routes';
import type { RecurringFrequency } from '@/src/types/recurringExpense';
import { formatINR, parseMoney, sanitizeAmountInput } from '@/src/utils/currency';
import { currentMonthKey, toISODate } from '@/src/utils/date';
import { errorMessage } from '@/src/utils/errors';
import { recurringFieldErrors, type FieldErrors } from '@/src/utils/validation';

const FREQUENCIES: Array<{ id: RecurringFrequency; label: string }> = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

export function RecurringFormScreen({ recurringId }: { recurringId?: string }) {
  const { data, addRecurring, updateRecurring, deleteRecurring } = useBudget();
  const { colors } = useTheme();
  const existing = data.recurringExpenses.find((item) => item.id === recurringId);
  const [name, setName] = useState(existing?.name ?? '');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId ?? data.categories[0]?.id ?? '');
  const [frequency, setFrequency] = useState<RecurringFrequency>(existing?.frequency ?? 'monthly');
  const [startDate, setStartDate] = useState(existing?.startDate ?? `${currentMonthKey()}-01`);
  const [endDate, setEndDate] = useState(existing?.endDate ?? '');
  const [useEnd, setUseEnd] = useState(Boolean(existing?.endDate));
  const [active, setActive] = useState(existing?.active ?? true);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (recurringId && !existing) {
    return (
      <FormScreen>
        <ModalHeader title="Recurring expense" />
        <EmptyState icon="repeat" title="Template not found" message="It may have been deleted." actionLabel="Go back" onAction={goBack} />
      </FormScreen>
    );
  }

  const save = () => {
    const input = {
      name,
      amount: parseMoney(amount) ?? Number.NaN,
      categoryId,
      frequency,
      startDate,
      endDate: useEnd ? endDate : undefined,
      active,
      notes,
    };
    const nextErrors = recurringFieldErrors(input, data.categories);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      if (existing) updateRecurring(existing.id, input);
      else addRecurring(input);
      goBack();
    } catch (error) {
      setFormError(errorMessage(error, 'Could not save this recurring expense.'));
    }
  };

  return (
    <FormScreen footer={<CustomButton label={existing ? 'Save recurring expense' : 'Add recurring expense'} onPress={save} />}>
      <ModalHeader title={existing ? 'Edit recurring' : 'New recurring'} subtitle="Templates do not post until you generate them." />
      {formError ? <Banner tone="danger" message={formError} /> : null}
      <TextField label="Expense name" value={name} onChangeText={setName} placeholder="Rent" error={errors.name} />
      <TextField
        label="Amount"
        value={amount}
        onChangeText={(value) => setAmount(sanitizeAmountInput(value))}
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
            <Chip key={category.id} label={category.name} selected={category.id === categoryId} onPress={() => setCategoryId(category.id)} />
          ))}
        </View>
        {errors.categoryId ? <AppText variant="caption" color={colors.danger}>{errors.categoryId}</AppText> : null}
      </View>
      <View style={{ gap: 8 }}>
        <AppText variant="label" muted>
          Frequency
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FREQUENCIES.map((item) => (
            <Chip key={item.id} label={item.label} selected={frequency === item.id} onPress={() => setFrequency(item.id)} />
          ))}
        </View>
      </View>
      <DateField label="Start date" value={startDate} onChange={setStartDate} error={errors.startDate} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="body">Set an end date</AppText>
        <Switch
          value={useEnd}
          onValueChange={(value) => {
            setUseEnd(value);
            if (value && !endDate) setEndDate(toISODate(new Date()));
          }}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.onPrimary}
        />
      </View>
      {useEnd ? <DateField label="End date" value={endDate || toISODate(new Date())} onChange={setEndDate} error={errors.endDate} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <AppText variant="body">Active</AppText>
          <AppText variant="caption" muted>
            Paused templates are skipped when you generate expenses.
          </AppText>
        </View>
        <Switch value={active} onValueChange={setActive} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.onPrimary} />
      </View>
      <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline error={errors.notes} />
      {existing ? <CustomButton label="Delete template" variant="danger" onPress={() => setConfirmDelete(true)} /> : null}
      <ConfirmDialog
        visible={confirmDelete}
        title="Delete recurring expense"
        message={existing ? `Delete the ${existing.name} template for ${formatINR(existing.amount)}? Expenses already created stay in history.` : ''}
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (existing) deleteRecurring(existing.id);
          setConfirmDelete(false);
          goBack();
        }}
      />
    </FormScreen>
  );
}
