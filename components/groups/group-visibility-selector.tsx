import { SelectionChip } from '@/components/ui/selection-chip';
import { Text } from '@/components/ui/text';
import type { AvailabilityVisibility } from '@/lib/group-store';
import { View } from 'react-native';
import { GROUP_VISIBILITY_OPTIONS } from './group-visibility-option';

export function GroupVisibilitySelector({
  value,
  onChange,
  disabled = false,
}: {
  value: AvailabilityVisibility;
  onChange: (value: AvailabilityVisibility) => void;
  disabled?: boolean;
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {GROUP_VISIBILITY_OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <SelectionChip
            key={option.value}
            appearance="solid"
            size="md"
            selected={selected}
            accessibilityRole="radio"
            disabled={disabled}
            onPress={() => onChange(option.value)}
          >
            <Text>{option.title}</Text>
          </SelectionChip>
        );
      })}
    </View>
  );
}
