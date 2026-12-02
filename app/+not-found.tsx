import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { useTheme } from '@/src/context/ThemeContext';

export default function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Not found', headerShown: false }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.background, gap: 12 }}>
        <AppText variant="heading">This screen is not available.</AppText>
        <Link href="/">
          <AppText variant="body" color={colors.primary}>
            Back to MyBudget
          </AppText>
        </Link>
      </View>
    </>
  );
}
