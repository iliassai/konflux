import { SelectionChip } from '@/components/ui/selection-chip';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export type PlanListView = 'open' | 'confirmed';

type PlanViewToggleProps = {
  value: PlanListView;
  onChange: (view: PlanListView) => void;
};

export function PlanViewToggle({ value, onChange }: PlanViewToggleProps) {
  return (
    <View className="flex-row">
      {(['open', 'confirmed'] as const).map((view) => {
        const selected = value === view;

        return (
          <SelectionChip
            key={view}
            appearance="soft"
            selected={selected}
            size="md"
            accessibilityRole="button"
            onPress={() => onChange(view)}
            className="flex-1 border-0 px-2 py-3">
            <Text className="capitalize">
              {view}
            </Text>
          </SelectionChip>
        );
      })}
    </View>
  );
}
