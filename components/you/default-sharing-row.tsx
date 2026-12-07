import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { AvailabilityVisibility } from '@/lib/group-store';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

const labels: Record<AvailabilityVisibility, string> = {
  hidden: 'Hidden',
  busy_only: 'Busy only',
  titles: 'Titles',
  full: 'Full',
};

type DefaultSharingRowProps = {
  value: AvailabilityVisibility;
  onPress: () => void;
};

export function DefaultSharingRow({ value, onPress }: DefaultSharingRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Card size="comfortable" className="flex-row items-center justify-between">
        <View className="flex-1 gap-0.5">
          <Text variant="emphasis">Default group visibility</Text>
          <Text variant="secondary">What new groups can see</Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="text-sm font-medium text-muted-foreground">{labels[value]}</Text>
          <Icon as={ChevronRight} className="size-[18px] text-muted-foreground" />
        </View>
      </Card>
    </Pressable>
  );
}
