import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/src/components/AppText';
import { Banner } from '@/src/components/Banner';
import { CustomButton } from '@/src/components/CustomButton';
import { FormScreen } from '@/src/components/FormScreen';
import { Icon } from '@/src/components/Icon';
import { ModalHeader } from '@/src/components/ModalHeader';
import { TextField } from '@/src/components/TextField';
import { CATEGORY_COLORS, CATEGORY_ICONS, DEFAULT_CATEGORY_COLOR, DEFAULT_CATEGORY_ICON } from '@/src/constants/icons';
import { useBudget } from '@/src/context/BudgetContext';
import { useTheme } from '@/src/context/ThemeContext';
import { goBack } from '@/src/navigation/routes';
import { formatINR, parseMoney, sanitizeAmountInput } from '@/src/utils/currency';
import { errorMessage } from '@/src/utils/errors';
import { categoryFieldErrors, type FieldErrors } from '@/src/utils/validation';

export function AddCategoryScreen({ categoryId }: { categoryId?: string }) {
  const { data, summary, addCategory, updateCategory } = useBudget();
  const { colors } = useTheme();
  const existing = data.categories.find((category) => category.id === categoryId);
  const [name, setName] = useState(existing?.name ?? '');
  const [budget, setBudget] = useState(existing ? String(existing.monthlyBudget) : '');
  const [icon, setIcon] = useState(existing?.icon ?? DEFAULT_CATEGORY_ICON);
  const [color, setColor] = useState(existing?.color ?? DEFAULT_CATEGORY_COLOR);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const save = () => {
    const input = {
      name,
      monthlyBudget: parseMoney(budget, true) ?? Number.NaN,
      icon,
      color,
    };
    const nextErrors = categoryFieldErrors(input, data.categories, existing?.id);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    try {
      if (existing) updateCategory(existing.id, input);
      else addCategory(input);
      goBack();
    } catch (error) {
      setFormError(errorMessage(error, 'Could not save this category.'));
    }
  };

  return (
    <FormScreen footer={<CustomButton label={existing ? 'Save category' : 'Add category'} onPress={save} />}>
      <ModalHeader
        title={existing ? 'Edit category' : 'New category'}
        subtitle="This sets the default monthly budget."
      />
      {formError ? <Banner tone="danger" message={formError} /> : null}
      <TextField label="Category name" value={name} onChangeText={setName} placeholder="Groceries" error={errors.name} />
      <TextField
        label="Monthly allocated budget"
        value={budget}
        onChangeText={(value) => setBudget(sanitizeAmountInput(value))}
        placeholder="0"
        keyboardType="decimal-pad"
        prefix="₹"
        error={errors.monthlyBudget}
        hint={`${formatINR(summary.unallocated)} is unallocated in the month you are viewing. It is not assigned automatically.`}
      />
      <View style={{ gap: 8 }}>
        <AppText variant="label" muted>
          Icon
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORY_ICONS.map((item) => {
            const selected = item === icon;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => setIcon(item)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? colors.accentSoft : colors.card,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : colors.border,
                }}>
                <Icon name={item} size={20} color={colors.primary} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <AppText variant="label" muted>
          Color
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {CATEGORY_COLORS.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityLabel={`Color ${item}`}
              onPress={() => setColor(item)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: item,
                borderWidth: item === color ? 3 : 0,
                borderColor: colors.text,
              }}
            />
          ))}
        </View>
      </View>
      <AppText variant="caption" muted>
        Months with a custom budget keep the amounts saved for that month.
      </AppText>
    </FormScreen>
  );
}
