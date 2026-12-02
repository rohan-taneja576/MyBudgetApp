import { View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { CustomButton } from '@/src/components/CustomButton';
import { Icon } from '@/src/components/Icon';
import { useTheme } from '@/src/context/ThemeContext';

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 12, gap: 8 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: colors.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}>
        <Icon name={icon} size={28} color={colors.primary} />
      </View>
      <AppText variant="heading" center>
        {title}
      </AppText>
      <AppText variant="body" muted center>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <View style={{ alignSelf: 'stretch', marginTop: 12 }}>
          <CustomButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
