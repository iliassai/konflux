import { SelectionChip } from '@/components/ui/selection-chip';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export type AppTheme = 'system' | 'light' | 'dark';

type ThemeSelectorProps = {
  value: AppTheme;
  onChange: (theme: AppTheme) => void;
};

const options: AppTheme[] = ['system', 'light', 'dark'];

export function ThemeSelector({ value, onChange }: ThemeSelectorProps) {
  return (
    <View className="flex-row gap-2">
      {options.map((option) => {
        const selected = option === value;

        return (
          <SelectionChip
            key={option}
            appearance="solid"
            selected={selected}
            size="md"
            accessibilityRole="button"
            onPress={() => onChange(option)}
            className="h-12 flex-1 capitalize">
            <Text className="capitalize">
              {option}
            </Text>
          </SelectionChip>
        );
      })}
    </View>
  );
}
