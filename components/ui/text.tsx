import { cn } from '@/lib/utils';
import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Text as RNText, type Role } from 'react-native';

const textVariants = cva(
  cn(
    'text-foreground text-base',
    Platform.select({
      web: 'select-text',
    })
  ),
  {
    variants: {
      variant: {
        default: '',
        screenTitle: 'text-3xl font-bold',
        pageTitle: 'text-2xl font-bold',
        dialogTitle: 'text-2xl font-bold',
        cardTitleLarge: 'text-lg font-bold',
        cardTitle: 'text-base font-semibold',
        compactTitle: 'text-sm font-semibold',
        emphasis: 'text-base font-semibold',
        eyebrow: 'text-xs text-muted-foreground',
        microLabel: 'text-[10px] font-semibold tracking-wider text-muted-foreground',
        sectionLabel: 'text-xs font-semibold uppercase tracking-wider text-muted-foreground',
        subheading: 'text-base text-muted-foreground',
        secondary: 'text-sm text-muted-foreground',
        secondaryMedium: 'text-sm font-medium text-muted-foreground',
        status: 'text-sm font-semibold text-muted-foreground',
        bodySecondary: 'text-sm leading-5 text-muted-foreground',
        caption: 'text-xs text-muted-foreground',
        captionBody: 'text-xs leading-5 text-muted-foreground',
        captionEmphasis: 'text-xs font-semibold',
        avatarInitials: 'text-[10px] font-semibold text-primary',
        todoTitle: 'font-medium',
        completedTodo: 'font-medium text-muted-foreground line-through',
        h1: cn(
          'text-center text-4xl font-extrabold tracking-tight',
          Platform.select({ web: 'scroll-m-20 text-balance' })
        ),
        h2: cn(
          'border-border border-b pb-2 text-3xl font-semibold tracking-tight',
          Platform.select({ web: 'scroll-m-20 first:mt-0' })
        ),
        h3: cn('text-2xl font-semibold tracking-tight', Platform.select({ web: 'scroll-m-20' })),
        h4: cn('text-xl font-semibold tracking-tight', Platform.select({ web: 'scroll-m-20' })),
        p: 'mt-3 leading-7 sm:mt-6',
        blockquote: 'mt-4 border-l-2 pl-3 italic sm:mt-6 sm:pl-6',
        code: cn(
          'bg-muted relative rounded px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold'
        ),
        lead: 'text-muted-foreground text-xl',
        large: 'text-lg font-semibold',
        small: 'text-sm font-medium leading-none',
        muted: 'text-muted-foreground text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

type TextVariantProps = VariantProps<typeof textVariants>;

type TextVariant = NonNullable<TextVariantProps['variant']>;

const ROLE: Partial<Record<TextVariant, Role>> = {
  screenTitle: 'heading',
  pageTitle: 'heading',
  dialogTitle: 'heading',
  cardTitleLarge: 'heading',
  cardTitle: 'heading',
  sectionLabel: 'heading',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  blockquote: Platform.select({ web: 'blockquote' as Role }),
  code: Platform.select({ web: 'code' as Role }),
};

const ARIA_LEVEL: Partial<Record<TextVariant, string>> = {
  screenTitle: '1',
  pageTitle: '1',
  dialogTitle: '1',
  cardTitleLarge: '3',
  cardTitle: '3',
  sectionLabel: '2',
  h1: '1',
  h2: '2',
  h3: '3',
  h4: '4',
};

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({
  className,
  asChild = false,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof RNText> &
  React.RefAttributes<typeof RNText> &
  TextVariantProps & {
    asChild?: boolean;
  }) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;
  return (
    <Component
      className={cn(textVariants({ variant }), textClass, className)}
      role={variant ? ROLE[variant] : undefined}
      aria-level={variant ? ARIA_LEVEL[variant] : undefined}
      {...props}
    />
  );
}

export { Text, TextClassContext };
