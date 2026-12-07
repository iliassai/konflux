import { SelectionChip } from '@/components/ui/selection-chip';
import { Text } from '@/components/ui/text';

export function ProposalChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <SelectionChip
      appearance="solid"
      size="md"
      selected={selected}
      accessibilityRole="radio"
      onPress={onPress}
    >
      <Text className="text-sm">{label}</Text>
    </SelectionChip>
  );
}
