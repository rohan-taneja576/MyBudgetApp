import { Tabs, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fab } from '@/src/components/Fab';
import { Icon } from '@/src/components/Icon';
import { useBudget } from '@/src/context/BudgetContext';
import { useTheme } from '@/src/context/ThemeContext';
import { openExpenseForm } from '@/src/navigation/routes';
import { currentMonthKey, toISODate } from '@/src/utils/date';

export function AppNavigator() {
  const { colors } = useTheme();
  const { viewMonth } = useBudget();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const showFab = !pathname.endsWith('/manage');
  const tint = (color: unknown) => (typeof color === 'string' ? color : colors.primary);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.border,
            height: 58 + insets.bottom,
            paddingTop: 6,
            paddingBottom: Math.max(insets.bottom, 8),
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => <Icon name={focused ? 'view-dashboard' : 'view-dashboard-outline'} color={tint(color)} size={22} />,
          }}
        />
        <Tabs.Screen
          name="transactions"
          options={{
            title: 'Transactions',
            tabBarIcon: ({ color }) => <Icon name="format-list-bulleted" color={tint(color)} size={22} />,
          }}
        />
        <Tabs.Screen
          name="reports"
          options={{
            title: 'Reports',
            tabBarIcon: ({ color, focused }) => <Icon name={focused ? 'file-document' : 'file-document-outline'} color={tint(color)} size={22} />,
          }}
        />
        <Tabs.Screen
          name="manage"
          options={{
            title: 'Manage',
            tabBarIcon: ({ color }) => <Icon name="tune-variant" color={tint(color)} size={22} />,
          }}
        />
      </Tabs>
      {showFab ? (
        <Fab
          onPress={() =>
            openExpenseForm({
              date: viewMonth === currentMonthKey() ? toISODate(new Date()) : `${viewMonth}-01`,
            })
          }
        />
      ) : null}
    </>
  );
}
