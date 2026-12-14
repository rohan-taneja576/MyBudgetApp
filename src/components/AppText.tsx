import type { ReactNode } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { useTheme } from '@/src/context/ThemeContext';

type Variant = 'hero' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'amount';

interface AppTextProps {
  children: ReactNode;
  variant?: Variant;
  muted?: boolean;
  color?: string;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

export function AppText({ children, variant = 'body', muted, color, center, style, numberOfLines }: AppTextProps) {
  const { colors } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        styles[variant],
        { color: color ?? (muted ? colors.textMuted : colors.text) },
        center ? styles.center : null,
        style,
      ]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  hero: { fontSize: 40, lineHeight: 46, fontWeight: '700', letterSpacing: -1, fontVariant: ['tabular-nums'] },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.7 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3 },
  amount: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6, fontVariant: ['tabular-nums'] },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  center: { textAlign: 'center' },
});
