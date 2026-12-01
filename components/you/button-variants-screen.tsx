import { Button, type ButtonProps } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

const buttonVariants: {
  name: string;
  description: string;
  variant: NonNullable<ButtonProps['variant']>;
  label: string;
}[] = [
  { name: 'Default', description: 'Primary action', variant: 'default', label: 'Continue' },
  { name: 'Destructive', description: 'Remove or cancel an action', variant: 'destructive', label: 'Delete item' },
  { name: 'Outline', description: 'Secondary action with a border', variant: 'outline', label: 'View details' },
  { name: 'Secondary', description: 'Supporting action', variant: 'secondary', label: 'Maybe later' },
  { name: 'Ghost', description: 'Low emphasis action', variant: 'ghost', label: 'Skip for now' },
  { name: 'Link', description: 'Inline navigation action', variant: 'link', label: 'Learn more' },
];

export function ButtonVariantsScreen() {
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/you');
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-5 px-5 pb-8 pt-10">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to You"
        onPress={goBack}
        hitSlop={8}
        className="-ml-1 flex-row items-center gap-1 self-start py-1">
        <Icon as={ChevronLeft} className="size-5 text-muted-foreground" />
        <Text className="text-sm text-muted-foreground">You</Text>
      </Pressable>

      <View className="gap-1">
        <Text className="text-3xl font-bold">Button variants</Text>
        <Text className="text-sm text-muted-foreground">
          Preview of the button styles used across Konflux.
        </Text>
      </View>

      <View className="gap-3">
        {buttonVariants.map(({ name, description, variant, label }) => (
          <Card
            key={variant}
            className="flex-row items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-none">
            <View className="flex-1 gap-0.5">
              <Text className="font-semibold">{name}</Text>
              <Text className="text-xs text-muted-foreground">{description}</Text>
            </View>
            <Button
              variant={variant}
              size="sm"
              accessibilityLabel={`${name} button preview`}
              onPress={() => {}}>
              <Text>{label}</Text>
            </Button>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
