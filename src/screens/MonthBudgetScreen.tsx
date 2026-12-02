import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { CustomButton } from '@/src/components/CustomButton';
import { FormScreen } from '@/src/components/FormScreen';
import { ModalHeader } from '@/src/components/ModalHeader';
import { TextField } from '@/src/components/TextField';
import { useBudget } from '@/src/context/BudgetContext';
import { goBack } from '@/src/navigation/routes';
import { categoryBudgetForMonth, findMonthOverride, totalBudgetForMonth } from '@/src/utils/calculations';
import { formatINR, parseMoney, sanitizeAmountInput } from '@/src/utils/currency';
import { formatMonthLabel, isMonthKey } from '@/src/utils/date';
import { errorMessage } from '@/src/utils/errors';

export function MonthBudgetScreen({ month }: { month: string }) {
  const { data, saveMonthOverride, clearMonthOverride } = useBudget();
  const valid = isMonthKey(month);
  const override = valid ? findMonthOverride(data, month) : undefined;
  const [total, setTotal] = useState(valid ? String(totalBudgetForMonth(data, override)) : '');
  const [budgets, setBudgets] = useState<Record<string, string>>(() => {
    if (!valid) return {};
    return Object.fromEntries(data.categories.map((category) => [category.id, String(categoryBudgetForMonth(category, override))]));
  });
  const [error, setError] = useState<string | null>(null);

  if (!valid) {
    return (
      <FormScreen>
        <ModalHeader title="Month budget" />
        <Banner tone="danger" message="This month could not be opened." />
      </FormScreen>
    );
  }

  const save = () => {
    const totalBudget = parseMoney(total, true);
    if (totalBudget === null) {
      setError('Enter a total budget of zero or more.');
      return;
    }
    const categoryBudgets: Record<string, number> = {};
    for (const category of data.categories) {
      const amount = parseMoney(budgets[category.id] ?? '', true);
      if (amount === null) {
        setError(`Enter a budget of zero or more for ${category.name}.`);
        return;
      }
      categoryBudgets[category.id] = amount;
    }
    try {
      saveMonthOverride({ monthKey: month, totalBudget, categoryBudgets });
      goBack();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Could not save this month.'));
    }
  };

  const allocated = Object.values(budgets).reduce((sum, value) => sum + (parseMoney(value, true) ?? 0), 0);

  return (
    <FormScreen
      footer={
        <View style={{ gap: 10 }}>
          <CustomButton label="Save this month" onPress={save} />
          {override ? (
            <CustomButton
              label="Use default budgets"
              variant="secondary"
              onPress={() => {
                clearMonthOverride(month);
                goBack();
              }}
            />
          ) : null}
        </View>
      }>
      <ModalHeader title={formatMonthLabel(month)} subtitle="Saved amounts apply to this month only." />
      {error ? <Banner tone="danger" message={error} /> : null}
      <TextField
        label="Total monthly budget"
        value={total}
        onChangeText={(value) => setTotal(sanitizeAmountInput(value))}
        keyboardType="decimal-pad"
        prefix="₹"
        hint={`Default ${formatINR(data.settings.totalMonthlyBudget)}`}
      />
      {data.categories.map((category) => (
        <TextField
          key={category.id}
          label={category.name}
          value={budgets[category.id] ?? ''}
          onChangeText={(value) => setBudgets((current) => ({ ...current, [category.id]: sanitizeAmountInput(value) }))}
          keyboardType="decimal-pad"
          prefix="₹"
          hint={`Default ${formatINR(category.monthlyBudget)}`}
        />
      ))}
      <AppText variant="caption" muted>
        Allocated in this form: {formatINR(allocated)}. Unallocated stays unassigned.
      </AppText>
    </FormScreen>
  );
}
