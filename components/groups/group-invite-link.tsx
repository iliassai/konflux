import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { Copy, Share2 } from 'lucide-react-native';
import { View } from 'react-native';

export function GroupInviteLink({
  link,
  onCopy,
  onShare,
}: {
  link: string;
  onCopy: () => void;
  onShare: () => void;
}) {
  return (
    <Card size="compact" className="flex-row items-center gap-2 py-2">
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-[10px] font-semibold tracking-wider text-muted-foreground">INVITE LINK</Text>
        <Text className="text-sm font-semibold" numberOfLines={1} ellipsizeMode="middle">
          {link.replace(/^https:\/\//, '')}
        </Text>
      </View>
      <Button
        variant="ghost"
        size="icon"
        accessibilityLabel="Copy group invite link"
        onPress={onCopy}
        className="rounded-lg">
        <Icon as={Copy} className="size-[18px] text-muted-foreground" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        accessibilityLabel="Share group invite link"
        onPress={onShare}
        className="rounded-lg">
        <Icon as={Share2} className="size-[18px] text-muted-foreground" />
      </Button>
    </Card>
  );
}
