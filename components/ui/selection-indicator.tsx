import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';
import { cva } from 'class-variance-authority';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';

const indicatorVariants = cva('items-center justify-center border-2', {
  variants: {
    shape: {
      radio: 'rounded-full',
      checkbox: 'rounded-md',
    },
    size: {
      sm: 'size-5',
      md: 'size-6',
    },
    selected: {
      true: '',
      false: 'border-muted-foreground bg-background',
    },
  },
  compoundVariants: [
    { shape: 'radio', selected: true, className: 'border-primary bg-background' },
    { shape: 'checkbox', selected: true, className: 'border-primary bg-primary' },
  ],
  defaultVariants: { shape: 'radio', size: 'sm', selected: false },
});

type SelectionIndicatorProps = {
  selected: boolean;
  shape?: 'radio' | 'checkbox';
  size?: 'sm' | 'md';
};

export function SelectionIndicator({
  selected,
  shape = 'radio',
  size = 'sm',
}: SelectionIndicatorProps) {
  const isCheckbox = shape === 'checkbox';

  return (
    <View
      accessibilityElementsHidden
      className={indicatorVariants({ shape, size, selected })}>
      {selected && (
        isCheckbox ? (
          <Icon as={Check} className={cn('text-primary-foreground', size === 'sm' ? 'size-3' : 'size-4')} strokeWidth={3} />
        ) : (
          <View className={cn('rounded-full bg-primary', size === 'sm' ? 'size-2' : 'size-2.5')} />
        )
      )}
    </View>
  );
}
