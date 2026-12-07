import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Pressable } from 'react-native';

const selectionChipVariants = cva(
  'items-center justify-center border active:opacity-80 disabled:opacity-50',
  {
    variants: {
      appearance: {
        solid: '',
        soft: 'border-transparent',
        outline: '',
        text: 'border-transparent',
      },
      selected: {
        true: '',
        false: '',
      },
      size: {
        sm: 'min-h-9 gap-1.5 rounded-lg px-3',
        md: 'min-h-12 gap-2 rounded-xl px-4',
        lg: 'min-h-14 gap-2 rounded-2xl px-5',
      },
    },
    compoundVariants: [
      { appearance: 'solid', selected: true, className: 'border-primary bg-primary active:bg-primary/90' },
      { appearance: 'solid', selected: false, className: 'border-border bg-background active:bg-accent' },
      { appearance: 'soft', selected: true, className: 'bg-accent-soft active:bg-accent' },
      { appearance: 'soft', selected: false, className: 'bg-transparent active:bg-accent' },
      { appearance: 'outline', selected: true, className: 'border-primary bg-accent-soft active:bg-accent' },
      { appearance: 'outline', selected: false, className: 'border-border bg-background active:bg-accent' },
      { appearance: 'text', selected: true, className: 'bg-transparent active:bg-accent' },
      { appearance: 'text', selected: false, className: 'bg-transparent active:bg-accent' },
    ],
    defaultVariants: {
      appearance: 'solid',
      selected: false,
      size: 'md',
    },
  }
);

const selectionChipTextVariants = cva('font-semibold', {
  variants: {
    appearance: {
      solid: '',
      soft: '',
      outline: '',
      text: '',
    },
    selected: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    { appearance: 'solid', selected: true, className: 'text-primary-foreground' },
    { appearance: 'solid', selected: false, className: 'text-foreground' },
    { appearance: 'soft', selected: true, className: 'text-primary' },
    { appearance: 'soft', selected: false, className: 'text-muted-foreground' },
    { appearance: 'outline', selected: true, className: 'text-primary' },
    { appearance: 'outline', selected: false, className: 'text-muted-foreground' },
    { appearance: 'text', selected: true, className: 'text-primary' },
    { appearance: 'text', selected: false, className: 'text-muted-foreground' },
  ],
  defaultVariants: {
    appearance: 'solid',
    selected: false,
  },
});

type SelectionChipProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof selectionChipVariants> & {
    selected?: boolean;
  };

function SelectionChip({
  appearance,
  selected = false,
  size,
  className,
  accessibilityState,
  accessibilityRole = 'button',
  ...props
}: SelectionChipProps) {
  return (
    <TextClassContext.Provider value={selectionChipTextVariants({ appearance, selected })}>
      <Pressable
        accessibilityRole={accessibilityRole}
        accessibilityState={{ ...accessibilityState, selected }}
        className={cn(selectionChipVariants({ appearance, selected, size }), className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export { SelectionChip, selectionChipVariants, selectionChipTextVariants };
export type { SelectionChipProps };
