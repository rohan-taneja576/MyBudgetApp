import { Modal, Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { CustomButton } from '@/src/components/CustomButton';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable onPress={onCancel} style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end', padding: 16 }}>
        <Pressable
          onPress={() => undefined}
          style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 20, gap: 14 }}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="body" muted>
            {message}
          </AppText>
          <View style={{ gap: 10 }}>
            <CustomButton label={confirmLabel} variant={destructive ? 'danger' : 'primary'} onPress={onConfirm} />
            <CustomButton label={cancelLabel} variant="secondary" onPress={onCancel} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
