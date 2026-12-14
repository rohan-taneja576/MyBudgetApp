import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/src/context/ThemeContext';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  fab?: boolean;
}

export function Screen({ children, scroll = true, fab = false }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = fab ? 108 : 32;

  if (!scroll) {
    return <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>{children}</View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: bottom,
          gap: 16,
        }}>
        {children}
      </ScrollView>
    </View>
  );
}
