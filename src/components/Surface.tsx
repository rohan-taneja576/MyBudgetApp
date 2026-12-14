import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';

interface SurfaceProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  padded?: boolean;
}

export function Surface({ children, style, onPress, padded = true }: SurfaceProps) {
  const { colors, isDark } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: isDark ? colors.border : 'rgba(28, 33, 30, 0.04)',
    padding: padded ? 16 : 0,
    ...(isDark
      ? {}
      : {
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.06,
          shadowRadius: 16,
          elevation: 2,
        }),
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        android_ripple={{ color: colors.beige }}
        style={({ pressed }) => [base, pressed ? { opacity: 0.92 } : null, style]}>
        {children}
      </Pressable>
    );
  }

  return <View style={[base, style]}>{children}</View>;
}
