import { cva, type VariantProps } from 'class-variance-authority';
import { View } from 'react-native';

const eventAccentVariants = cva('h-11 w-1 rounded-full', {
  variants: {
    accent: {
      primary: 'bg-primary',
      positive: 'bg-positive',
      violet: 'bg-event-violet',
    },
  },
  defaultVariants: { accent: 'primary' },
});

export function EventAccent({ accent }: VariantProps<typeof eventAccentVariants>) {
  return <View className={eventAccentVariants({ accent })} accessibilityElementsHidden />;
}

export { eventAccentVariants };
