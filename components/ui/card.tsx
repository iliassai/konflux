import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { View } from 'react-native';

const cardVariants = cva('flex flex-col border shadow-none', {
  variants: {
    variant: {
      surface: 'rounded-xl border-border bg-card',
      soft: 'rounded-2xl border-transparent bg-accent-soft',
      selected: 'rounded-xl border-primary bg-accent-soft',
      success: 'rounded-xl border-positive bg-positive/10',
      canvas: 'rounded-xl border-border bg-background',
    },
    size: {
      compact: 'gap-2 px-3 py-3',
      default: 'gap-3 px-4 py-3',
      comfortable: 'gap-3 px-4 py-4',
      roomy: 'gap-3 px-4 py-5',
      flush: 'gap-0 p-0',
    },
  },
  defaultVariants: {
    variant: 'surface',
    size: 'default',
  },
});

type CardProps = React.ComponentProps<typeof View> &
  React.RefAttributes<View> &
  VariantProps<typeof cardVariants>;

function Card({
  className,
  variant,
  size,
  ...props
}: CardProps) {
  return (
    <TextClassContext.Provider value="text-card-foreground">
      <View className={cn(cardVariants({ variant, size }), className)} {...props} />
    </TextClassContext.Provider>
  );
}

function CardHeader({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('flex flex-col gap-1.5 px-6', className)} {...props} />;
}

function CardTitle({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<typeof Text>) {
  return (
    <Text
      ref={ref}
      variant="cardTitle"
      className={cn('leading-none', className)}
      {...props}
    />
  );
}

function CardDescription({
  className,
  ...props
}: React.ComponentProps<typeof Text> & React.RefAttributes<typeof Text>) {
  return <Text variant="secondary" className={className} {...props} />;
}

const cardContentVariants = cva('', {
  variants: {
    size: {
      default: 'px-6',
      compact: 'px-4',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

function CardContent({
  className,
  size,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View> & VariantProps<typeof cardContentVariants>) {
  return <View className={cn(cardContentVariants({ size }), className)} {...props} />;
}

function CardFooter({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('flex flex-row items-center px-6', className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, cardContentVariants, cardVariants };
export type { CardProps };
