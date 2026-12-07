import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Plus } from 'lucide-react-native';

type FloatingActionButtonProps = {
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function FloatingActionButton({
  onPress,
  accessibilityLabel = 'Add',
}: FloatingActionButtonProps) {
  return (
    <Button
      variant="default"
      size="fab"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="absolute bottom-5 right-5 shadow-lg shadow-black/20">
      <Icon as={Plus} className="size-[26px] text-primary-foreground" strokeWidth={2.5} />
    </Button>
  );
}
