import type { ThemeMode } from '@/src/types/budget';

export interface AppColors {
  background: string;
  card: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;
  beige: string;
  border: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  shadow: string;
  progressTrack: string;
  tabBar: string;
  input: string;
  overlay: string;
  hero: string;
  heroText: string;
  heroMuted: string;
  heroPill: string;
}

export const lightColors: AppColors = {
  background: '#F6F3EE',
  card: '#FFFFFF',
  text: '#1C211E',
  textMuted: '#66706A',
  primary: '#3E6B54',
  onPrimary: '#F7F4EF',
  accent: '#8FA396',
  accentSoft: '#E7F0EA',
  beige: '#E8DFD2',
  border: '#E6E0D6',
  danger: '#9C4A3C',
  dangerSoft: '#F8EBE7',
  warning: '#8A6A32',
  shadow: '#1C211E',
  progressTrack: '#E8E2D8',
  tabBar: '#FFFCF8',
  input: '#FFFFFF',
  overlay: 'rgba(28, 33, 30, 0.45)',
  hero: '#3E6B54',
  heroText: '#F7F4EF',
  heroMuted: 'rgba(247, 244, 239, 0.76)',
  heroPill: 'rgba(255, 255, 255, 0.14)',
};

export const darkColors: AppColors = {
  background: '#101614',
  card: '#1A2420',
  text: '#F4F1EA',
  textMuted: '#A7B2AB',
  primary: '#9DC5AE',
  onPrimary: '#102018',
  accent: '#7FA38C',
  accentSoft: '#24352C',
  beige: '#3A332A',
  border: '#2C3B34',
  danger: '#E0A396',
  dangerSoft: '#3A2824',
  warning: '#E2C48A',
  shadow: '#000000',
  progressTrack: '#2A3832',
  tabBar: '#16201C',
  input: '#15201C',
  overlay: 'rgba(0, 0, 0, 0.62)',
  hero: '#1C2C24',
  heroText: '#F4F1EA',
  heroMuted: 'rgba(244, 241, 234, 0.72)',
  heroPill: 'rgba(255, 255, 255, 0.06)',
};

export const themeColors: Record<ThemeMode, AppColors> = {
  light: lightColors,
  dark: darkColors,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  pill: 999,
};
