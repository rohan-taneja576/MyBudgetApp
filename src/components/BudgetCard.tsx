import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { MonthSwitcher } from '@/src/components/MonthSwitcher';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';
import type { MonthSummary } from '@/src/types/budget';
import { formatINR } from '@/src/utils/currency';

function Metric({ label, value, light }: { label: string; value: string; light?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <AppText variant="caption" color={light ? colors.heroMuted : colors.textMuted}>
        {label}
      </AppText>
      <AppText variant="body" color={light ? colors.heroText : colors.text} style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
        {value}
      </AppText>
    </View>
  );
}

export function BudgetCard({
  summary,
  onChangeMonth,
}: {
  summary: MonthSummary;
  onChangeMonth: (monthKey: string) => void;
}) {
  const { colors } = useTheme();
  const unallocatedColor = summary.unallocated < 0 ? '#F0C7A0' : colors.heroText;
  return (
    <View style={{ backgroundColor: colors.hero, borderRadius: radius.lg, padding: 18, gap: 18 }}>
      <MonthSwitcher monthKey={summary.monthKey} onChange={onChangeMonth} />
      <View style={{ gap: 4 }}>
        <AppText variant="label" color={colors.heroMuted}>
          Remaining
        </AppText>
        <AppText variant="hero" color={summary.remaining < 0 ? '#F3C7BE' : colors.heroText}>
          {formatINR(summary.remaining)}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1, backgroundColor: colors.heroPill, borderRadius: radius.md, padding: 12 }}>
          <Metric label="Total budget" value={formatINR(summary.totalBudget)} light />
        </View>
        <View style={{ flex: 1, backgroundColor: colors.heroPill, borderRadius: radius.md, padding: 12 }}>
          <Metric label="Total spent" value={formatINR(summary.totalSpent)} light />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Metric label="Allocated" value={formatINR(summary.allocated)} light />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="caption" color={colors.heroMuted}>
            Unallocated
          </AppText>
          <AppText variant="body" color={unallocatedColor} style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            {formatINR(summary.unallocated)}
          </AppText>
        </View>
      </View>
      {summary.customized ? (
        <AppText variant="caption" color={colors.heroMuted}>
          This month uses a custom budget.
        </AppText>
      ) : null}
    </View>
  );
}
