import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Icon } from '@/src/components/Icon';
import { TextField } from '@/src/components/TextField';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';
import { formatDisplayDate, parseISODate, toISODate } from '@/src/utils/date';

export function DateField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const parsed = parseISODate(value);
  const pickerValue = Number.isNaN(parsed.getTime()) ? new Date() : parsed;

  if (Platform.OS === 'web') {
    return <TextField label={label} value={value} onChangeText={onChange} placeholder="YYYY-MM-DD" error={error} autoCapitalize="none" />;
  }

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (event.type === 'dismissed' || !selected) return;
    onChange(toISODate(selected));
  };

  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen((current) => !current)}
        style={{
          minHeight: 52,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          backgroundColor: colors.input,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <AppText variant="body">{formatDisplayDate(value)}</AppText>
        <Icon name="calendar-month-outline" size={20} color={colors.primary} />
      </Pressable>
      {error ? (
        <AppText variant="caption" color={colors.danger}>
          {error}
        </AppText>
      ) : null}
      {open ? (
        <DateTimePicker value={pickerValue} mode="date" display={Platform.OS === 'ios' ? 'inline' : 'default'} onChange={handleChange} />
      ) : null}
    </View>
  );
}
