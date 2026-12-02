import { TextInput, View, type KeyboardTypeOptions } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { radius } from '@/src/constants/theme';
import { useTheme } from '@/src/context/ThemeContext';

interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  prefix?: string;
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  keyboardType,
  multiline,
  secureTextEntry,
  autoCapitalize = 'sentences',
  prefix,
}: TextFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <View
        style={{
          minHeight: multiline ? 96 : 52,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          backgroundColor: colors.input,
          paddingHorizontal: 14,
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          gap: 6,
        }}>
        {prefix ? (
          <AppText variant="body" color={colors.textMuted} style={{ marginTop: multiline ? 14 : 0 }}>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={keyboardType}
          multiline={multiline}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCapitalize !== 'none'}
          style={{
            flex: 1,
            color: colors.text,
            fontSize: 16,
            paddingVertical: multiline ? 14 : 0,
            minHeight: multiline ? 96 : 52,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
        />
      </View>
      {error ? (
        <AppText variant="caption" color={colors.danger}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
