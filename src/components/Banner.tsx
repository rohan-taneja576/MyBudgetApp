import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';

export function Banner({
  message,
  tone = 'info',
  actionLabel,
  onAction,
}: {
  message: string;
  tone?: 'info' | 'danger' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  const background = tone === 'danger' ? colors.dangerSoft : tone === 'warning' ? colors.beige : colors.accentSoft;
  const color = tone === 'danger' ? colors.danger : tone === 'warning' ? colors.warning : colors.primary;
  return (
    <View style={{ backgroundColor: background, borderRadius: radius.md, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <Icon name={tone === 'danger' ? 'alert-circle-outline' : 'information-outline'} size={18} color={color} />
      <View style={{ flex: 1, gap: 6 }}>
        <AppText variant="caption" color={color}>
          {message}
        </AppText>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction}>
            <AppText variant="caption" color={color} style={{ fontWeight: '700' }}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
