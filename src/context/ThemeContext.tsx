import { createContext, useContext, useMemo, type ReactNode } from 'react';

import { themeColors, type AppColors } from '@/src/constants/theme';
import { useBudget } from '@/src/context/BudgetContext';
import type { ThemeMode } from '@/src/types/budget';

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: AppColors;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data, setThemeMode } = useBudget();
  const mode = data.settings.theme;
  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: themeColors[mode],
      setTheme: setThemeMode,
    }),
    [mode, setThemeMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used within ThemeProvider.');
  return value;
}
