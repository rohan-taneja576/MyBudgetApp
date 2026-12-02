import { View } from 'react-native';

import { useTheme } from '@/src/context/ThemeContext';

export function ProgressBar({ progress, color }: { progress: number; color: string }) {
  const { colors } = useTheme();
  const width = `${Math.max(0, Math.min(progress, 1)) * 100}%` as const;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.max(0, Math.min(progress, 1)) * 100) }}
      style={{ height: 8, borderRadius: 999, backgroundColor: colors.progressTrack, overflow: 'hidden' }}>
      <View style={{ width, height: '100%', borderRadius: 999, backgroundColor: color }} />
    </View>
  );
}
