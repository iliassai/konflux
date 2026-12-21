import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ChevronLeft } from 'lucide-react-native';

type ScreenBackButtonProps = {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
};

export function ScreenBackButton({ label, accessibilityLabel, onPress }: ScreenBackButtonProps) {
  return (
    <Button
      variant="ghost"
      size="back"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={8}
      className="-ml-1 self-start gap-1">
      <Icon as={ChevronLeft} className="size-5 text-muted-foreground" />
      <Text className="text-muted-foreground">{label}</Text>
    </Button>
  );
}
