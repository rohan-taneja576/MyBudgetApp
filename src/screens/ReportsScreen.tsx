import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { CustomButton } from '@/src/components/CustomButton';
import { EmptyState } from '@/src/components/EmptyState';
import { MonthSwitcher } from '@/src/components/MonthSwitcher';
import { Screen } from '@/src/components/Screen';
import { Surface } from '@/src/components/Surface';
import { useBudget } from '@/src/context/BudgetContext';
import { useTheme } from '@/src/context/ThemeContext';
import { openCategoryForm, openMonthBudget } from '@/src/navigation/routes';
import { formatINR, formatPercent } from '@/src/utils/currency';

function Row({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 }}>
      <AppText variant="body" muted style={{ flex: 1 }}>
        {label}
      </AppText>
      <AppText variant="body" color={emphasize ? colors.primary : colors.text} style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
        {value}
      </AppText>
    </View>
  );
}

export function ReportsScreen() {
  const { summary, setViewMonth } = useBudget();
  const { colors } = useTheme();

  return (
    <Screen fab>
      <AppText variant="title">Monthly summary</AppText>
      <Surface>
        <MonthSwitcher monthKey={summary.monthKey} onChange={setViewMonth} tone="surface" />
      </Surface>
      <Surface padded={false} style={{ paddingHorizontal: 16 }}>
        <Row label="Total monthly budget" value={formatINR(summary.totalBudget)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row label="Total amount spent" value={formatINR(summary.totalSpent)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row label="Remaining balance" value={formatINR(summary.remaining)} emphasize />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row label="Transaction count" value={String(summary.transactionCount)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row label="Allocated" value={formatINR(summary.allocated)} />
        <View style={{ height: 1, backgroundColor: colors.border }} />
        <Row label="Unallocated" value={formatINR(summary.unallocated)} />
      </Surface>
      {summary.customized ? <AppText variant="caption" muted>This month uses a custom budget. Other months are unchanged.</AppText> : null}
      <AppText variant="heading">Category spending</AppText>
      {summary.categories.length === 0 ? (
        <EmptyState
          icon="shape-outline"
          title="No categories yet"
          message="Add a category and set the amount you want to spend on it."
          actionLabel="Add category"
          onAction={() => openCategoryForm()}
        />
      ) : null}
      {summary.categories.map((item) => (
        <Surface key={item.category.id} style={{ gap: 4 }}>
          <AppText variant="body" style={{ fontWeight: '700' }}>
            {item.category.name}
          </AppText>
          <AppText variant="caption" muted>
            Spent {formatINR(item.spent)} · Remaining {formatINR(item.remaining)}
          </AppText>
          <AppText variant="caption" muted>
            Budget {formatINR(item.budget)} · {formatPercent(item.percent)} · {item.transactionCount} transaction
            {item.transactionCount === 1 ? '' : 's'}
          </AppText>
        </Surface>
      ))}
      {summary.uncategorizedCount > 0 ? (
        <Surface style={{ gap: 4 }}>
          <AppText variant="body" style={{ fontWeight: '700' }}>
            Uncategorized
          </AppText>
          <AppText variant="caption" muted>
            Spent {formatINR(summary.uncategorizedSpent)} · {summary.uncategorizedCount} transaction
            {summary.uncategorizedCount === 1 ? '' : 's'}
          </AppText>
        </Surface>
      ) : null}
      <CustomButton
        label={summary.customized ? "Edit this month's budget" : "Customize this month's budget"}
        variant="secondary"
        onPress={() => openMonthBudget(summary.monthKey)}
      />
    </Screen>
  );
}
