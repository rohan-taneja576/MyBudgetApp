import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { Surface } from '@/src/components/Surface';
import { useTheme } from '@/src/context/ThemeContext';
import type { Transaction } from '@/src/types/transaction';
import { formatINR } from '@/src/utils/currency';
import { formatDisplayDate } from '@/src/utils/date';

export function ExpenseCard({
  transaction,
  categoryName,
  onPress,
  onDelete,
}: {
  transaction: Transaction;
  categoryName: string;
  onPress: () => void;
  onDelete: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Surface padded={false} style={{ flexDirection: 'row', alignItems: 'stretch' }}>
      <Pressable accessibilityRole="button" onPress={onPress} style={{ flex: 1, padding: 16, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="body" style={{ fontWeight: '700' }} numberOfLines={1}>
              {transaction.name}
            </AppText>
            <AppText variant="caption" muted>
              {categoryName} · {formatDisplayDate(transaction.date)}
              {transaction.recurringId ? ' · Recurring' : ''}
            </AppText>
          </View>
          <AppText variant="body" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            {formatINR(transaction.amount)}
          </AppText>
        </View>
        {transaction.notes ? (
          <AppText variant="caption" muted numberOfLines={2}>
            {transaction.notes}
          </AppText>
        ) : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${transaction.name}`}
        onPress={onDelete}
        hitSlop={8}
        style={{ width: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="trash-can-outline" size={18} color={colors.danger} />
      </Pressable>
    </Surface>
  );
}
