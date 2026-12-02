import { Pressable } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { useTheme } from '@/src/context/ThemeContext';

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: selected ? colors.primary : colors.card,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
      }}>
      <AppText variant="caption" color={selected ? colors.onPrimary : colors.text} style={{ fontWeight: '700' }}>
        {label}
      </AppText>
    </Pressable>
  );
}
