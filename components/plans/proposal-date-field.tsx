import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

function formatDate(date: Date) {
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date);
  const dayAndMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date);
  return `${weekday} ${dayAndMonth}`;
}

export function ProposalDateField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: Date;
  onPress: () => void;
}) {
  return (
    <View className="flex-1 gap-2">
      <Text variant="sectionLabel">{label}</Text>
      <Button
        variant="field"
        size="field"
        accessibilityRole="button"
        accessibilityLabel={`${label === 'FROM' ? 'Start' : 'End'} date, ${formatDate(value)}`}
        onPress={onPress}
        className="justify-start">
        <Text>{formatDate(value)}</Text>
      </Button>
    </View>
  );
}
