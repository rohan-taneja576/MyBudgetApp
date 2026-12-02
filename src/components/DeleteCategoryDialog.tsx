import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Chip } from '@/src/components/Chip';
import { CustomButton } from '@/src/components/CustomButton';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';
import type { Category } from '@/src/types/category';

export function DeleteCategoryDialog({
  visible,
  categoryName,
  transactionCount,
  recurringCount,
  targets,
  onCancel,
  onDeleteRecords,
  onMove,
}: {
  visible: boolean;
  categoryName: string;
  transactionCount: number;
  recurringCount: number;
  targets: Category[];
  onCancel: () => void;
  onDeleteRecords: () => void;
  onMove: (categoryId: string) => void;
}) {
  const { colors } = useTheme();
  const [targetId, setTargetId] = useState(targets[0]?.id ?? '');
  const selected = targets.find((category) => category.id === targetId) ?? targets[0];
  const recordLabel = [
    transactionCount ? `${transactionCount} transaction${transactionCount === 1 ? '' : 's'}` : '',
    recurringCount ? `${recurringCount} recurring expense${recurringCount === 1 ? '' : 's'}` : '',
  ]
    .filter(Boolean)
    .join(' and ');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable onPress={onCancel} style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}>
        <Pressable onPress={() => undefined} style={{ backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, gap: 14, maxHeight: '80%' }}>
          <AppText variant="heading">Delete {categoryName}</AppText>
          <AppText variant="body" muted>
            {categoryName} has {recordLabel}. Move them to another category, or delete them with {categoryName}.
          </AppText>
          {targets.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {targets.map((category) => (
                <Chip key={category.id} label={category.name} selected={category.id === selected?.id} onPress={() => setTargetId(category.id)} />
              ))}
            </ScrollView>
          ) : (
            <AppText variant="caption" muted>
              Create another category if you want to keep these records.
            </AppText>
          )}
          <View style={{ gap: 10 }}>
            {selected ? <CustomButton label={`Move to ${selected.name}`} onPress={() => onMove(selected.id)} /> : null}
            <CustomButton label="Delete them" variant="danger" onPress={onDeleteRecords} />
            <CustomButton label="Cancel" variant="secondary" onPress={onCancel} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
