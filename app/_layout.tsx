import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';

import { AppText } from '@/src/components/AppText';
import { CustomButton } from '@/src/components/CustomButton';
import { BudgetProvider, useBudget } from '@/src/context/BudgetContext';
import { ThemeProvider, useTheme } from '@/src/context/ThemeContext';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  return (
    <BudgetProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </BudgetProvider>
  );
}

function RootNavigator() {
  const { ready, loadError, reload } = useBudget();
  const { colors, isDark } = useTheme();

  useEffect(() => {
    if (ready || loadError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loadError, ready]);

  if (loadError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: 24, gap: 16 }}>
        <AppText variant="title">MyBudget</AppText>
        <AppText variant="body" muted>
          {loadError}
        </AppText>
        <CustomButton label="Try again" onPress={reload} />
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <AppText variant="title">MyBudget</AppText>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="expense-form" options={{ presentation: 'modal' }} />
        <Stack.Screen name="categories" />
        <Stack.Screen name="category-detail" />
        <Stack.Screen name="category-form" options={{ presentation: 'modal' }} />
        <Stack.Screen name="recurring" />
        <Stack.Screen name="recurring-form" options={{ presentation: 'modal' }} />
        <Stack.Screen name="month-budget" />
        <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
