import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { ProgressBar } from '@/src/components/ProgressBar';
import { Surface } from '@/src/components/Surface';
import { useTheme } from '@/src/context/ThemeContext';
import type { MonthCategorySummary } from '@/src/types/budget';
import { formatINR, formatPercent } from '@/src/utils/currency';

function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function CategoryCard({ item, onPress }: { item: MonthCategorySummary; onPress: () => void }) {
  const { colors } = useTheme();
  const over = item.remaining < 0;
  const accent = over ? colors.danger : item.category.color;
  return (
    <Surface onPress={onPress} style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 16,
            backgroundColor: withAlpha(item.category.color, 0.16),
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Icon name={item.category.icon} size={22} color={item.category.color} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading" numberOfLines={1}>
            {item.category.name}
          </AppText>
          <AppText variant="caption" color={over ? colors.danger : colors.textMuted}>
            Remaining {formatINR(item.remaining)}
          </AppText>
        </View>
        <AppText variant="caption" color={accent} style={{ fontWeight: '700' }}>
          {formatPercent(item.percent)}
        </AppText>
      </View>
      <ProgressBar progress={item.budget > 0 ? item.spent / item.budget : item.spent > 0 ? 1 : 0} color={accent} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AppText variant="caption" muted>
          Budget {formatINR(item.budget)}
        </AppText>
        <AppText variant="caption" muted>
          Spent {formatINR(item.spent)}
        </AppText>
      </View>
    </Surface>
  );
}
