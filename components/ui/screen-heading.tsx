import { Text } from '@/components/ui/text';
import { View } from 'react-native';

type ScreenHeadingProps = {
  eyebrow: string;
  title: string;
};

export function ScreenHeading({ eyebrow, title }: ScreenHeadingProps) {
  return (
    <View className="gap-1">
      <Text variant="eyebrow">{eyebrow}</Text>
      <Text variant="screenTitle">{title}</Text>
    </View>
  );
}
