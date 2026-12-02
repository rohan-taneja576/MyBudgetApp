import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface CustomButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
}

export function CustomButton({ label, onPress, variant = 'primary', disabled, loading, icon }: CustomButtonProps) {
  const { colors } = useTheme();
  const background =
    variant === 'primary' ? colors.primary : variant === 'danger' ? colors.danger : variant === 'secondary' ? colors.accentSoft : 'transparent';
  const textColor = variant === 'primary' ? colors.onPrimary : variant === 'danger' ? '#FFF8F5' : colors.primary;
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 52,
          borderRadius: radius.md,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 18,
          borderWidth: variant === 'ghost' ? 1 : 0,
          borderColor: colors.border,
          opacity: inactive ? 0.5 : pressed ? 0.88 : 1,
        },
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <Icon name={icon} size={18} color={textColor} /> : null}
          <AppText variant="body" color={textColor} style={{ fontWeight: '700' }}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
