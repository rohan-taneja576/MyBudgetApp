import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { useTheme } from '@/src/context/ThemeContext';
import { goBack } from '@/src/navigation/routes';

export function ModalHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={goBack}
        hitSlop={8}
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="arrow-left" size={20} color={colors.primary} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <AppText variant="heading">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}
