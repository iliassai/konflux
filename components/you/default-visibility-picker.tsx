import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import type { AvailabilityVisibility } from '@/lib/group-store';
import { Check } from 'lucide-react-native';
import { Modal, Pressable, View } from 'react-native';

const options: { value: AvailabilityVisibility; title: string; description: string }[] = [
  { value: 'hidden', title: 'Hidden', description: 'Nothing at all' },
  { value: 'busy_only', title: 'Busy only', description: 'Blocks marked busy, no details' },
  { value: 'titles', title: 'Titles', description: 'Event names only' },
  { value: 'full', title: 'Full', description: 'Names, notes and location' },
];

type DefaultVisibilityPickerProps = {
  visible: boolean;
  value: AvailabilityVisibility;
  onSelect: (value: AvailabilityVisibility) => void;
  onClose: () => void;
};

export function DefaultVisibilityPicker({ visible, value, onSelect, onClose }: DefaultVisibilityPickerProps) {
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
      onRequestClose={onClose}>
      <View className={modalBackdropVariants({ alignment: 'bottom', strength: 'strong' })}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close visibility options"
          onPress={onClose}
          className="flex-1"
        />
        <View className={modalSurfaceVariants({ variant: 'sheet' })}>
          <Text className="text-lg font-semibold">Default group visibility</Text>
          <Text variant="secondary">Choose what new groups can see.</Text>
          {options.map((option) => {
            const selected = option.value === value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onSelect(option.value)}
                className="rounded-xl active:opacity-80">
                <Card
                  variant={selected ? 'selected' : 'surface'}
                  size="comfortable"
                  className="flex-row items-center justify-between">
                  <View className="gap-0.5">
                    <Text className="font-semibold">{option.title}</Text>
                    <Text variant="secondary">{option.description}</Text>
                  </View>
                  {selected && <Icon as={Check} className="size-5 text-primary" />}
                </Card>
              </Pressable>
            );
          })}
          <Button variant="destructiveGhost" size="sm" onPress={onClose} className="self-center">
            <Text>Cancel</Text>
          </Button>
        </View>
      </View>
    </Modal>
  );
}
