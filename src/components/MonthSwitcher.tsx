import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { useTheme } from '@/src/context/ThemeContext';
import { formatMonthLabel, shiftMonth } from '@/src/utils/date';

export function MonthSwitcher({
  monthKey,
  onChange,
  tone = 'hero',
}: {
  monthKey: string;
  onChange: (monthKey: string) => void;
  tone?: 'hero' | 'surface';
}) {
  const { colors } = useTheme();
  const text = tone === 'hero' ? colors.heroText : colors.text;
  const button = tone === 'hero' ? colors.heroPill : colors.accentSoft;
  const icon = tone === 'hero' ? colors.heroText : colors.primary;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        onPress={() => onChange(shiftMonth(monthKey, -1))}
        hitSlop={8}
        style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: button }}>
        <Icon name="chevron-left" size={22} color={icon} />
      </Pressable>
      <AppText variant="heading" color={text} numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
        {formatMonthLabel(monthKey)}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        onPress={() => onChange(shiftMonth(monthKey, 1))}
        hitSlop={8}
        style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: button }}>
        <Icon name="chevron-right" size={22} color={icon} />
      </Pressable>
    </View>
  );
}
