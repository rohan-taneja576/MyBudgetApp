import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { CustomButton } from '@/src/components/CustomButton';
import { EmptyState } from '@/src/components/EmptyState';
import { ModalHeader } from '@/src/components/ModalHeader';
import { Screen } from '@/src/components/Screen';
import { Surface } from '@/src/components/Surface';
import { useBudget } from '@/src/context/BudgetContext';
import { useTheme } from '@/src/context/ThemeContext';
import { openRecurringForm } from '@/src/navigation/routes';
import type { RecurringExpense } from '@/src/types/recurringExpense';
import { categoryName } from '@/src/utils/calculations';
import { formatINR } from '@/src/utils/currency';
import { formatDisplayDate } from '@/src/utils/date';

const FREQUENCY_LABEL = { weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' } as const;

export function RecurringExpensesScreen() {
  const { data, updateRecurring, generateDue } = useBudget();
  const { colors } = useTheme();
  const [notice, setNotice] = useState<string | null>(null);

  const toggle = (item: RecurringExpense) => {
    updateRecurring(item.id, {
      name: item.name,
      amount: item.amount,
      categoryId: item.categoryId,
      frequency: item.frequency,
      startDate: item.startDate,
      endDate: item.endDate,
      active: !item.active,
      notes: item.notes,
    });
  };

  const generate = () => {
    const result = generateDue();
    if (result.created === 0) {
      setNotice(result.skipped > 0 ? 'No expenses were due. Some templates no longer have a category.' : 'No new expenses were due.');
      return;
    }
    const skipped = result.skipped > 0 ? ` ${result.skipped} template${result.skipped === 1 ? '' : 's'} had no category.` : '';
    setNotice(`Added ${result.created} expense${result.created === 1 ? '' : 's'}.${skipped}`);
  };

  return (
    <Screen>
      <ModalHeader title="Recurring" subtitle="Generate due expenses when you are ready" />
      <CustomButton label="Generate due expenses" icon="repeat" onPress={generate} />
      {notice ? <Banner message={notice} /> : null}
      <AppText variant="caption" muted>
        Each schedule creates one expense per period. Running this again skips periods that already exist.
      </AppText>
      {data.recurringExpenses.length === 0 ? (
        <EmptyState icon="repeat" title="No recurring expenses" message="Add rent, insurance, or anything else that repeats." />
      ) : (
        data.recurringExpenses.map((item) => (
          <Surface key={item.id} padded={false} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable accessibilityRole="button" onPress={() => openRecurringForm(item.id)} style={{ flex: 1, padding: 16, gap: 4 }}>
              <AppText variant="body" style={{ fontWeight: '700' }}>
                {item.name}
              </AppText>
              <AppText variant="caption" muted>
                {formatINR(item.amount)} · {FREQUENCY_LABEL[item.frequency]} · {categoryName(data, item.categoryId)}
              </AppText>
              <AppText variant="caption" muted>
                Starts {formatDisplayDate(item.startDate)}
                {item.endDate ? ` · Ends ${formatDisplayDate(item.endDate)}` : ''}
              </AppText>
              <AppText variant="caption" color={item.active ? colors.primary : colors.textMuted}>
                {item.active ? 'Active' : 'Paused'}
              </AppText>
            </Pressable>
            <View style={{ paddingRight: 12 }}>
              <Switch
                accessibilityLabel={`${item.active ? 'Pause' : 'Activate'} ${item.name}`}
                value={item.active}
                onValueChange={() => toggle(item)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.onPrimary}
              />
            </View>
          </Surface>
        ))
      )}
      <CustomButton label="Add recurring expense" variant="secondary" onPress={() => openRecurringForm()} />
    </Screen>
  );
}
