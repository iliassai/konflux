import { cn } from '@/lib/utils';
import { useThemeColors } from '@/lib/theme';
import { cva, type VariantProps } from 'class-variance-authority';
import { TextInput } from 'react-native';

const textFieldVariants = cva('border border-border bg-card px-4 text-base text-foreground', {
  variants: {
    size: {
      sm: 'h-12 rounded-xl',
      md: 'h-14 rounded-2xl font-medium',
    },
    state: {
      default: '',
      invalid: 'border-destructive',
    },
  },
  defaultVariants: {
    size: 'md',
    state: 'default',
  },
});

type TextFieldProps = React.ComponentProps<typeof TextInput> & VariantProps<typeof textFieldVariants>;

function TextField({ className, size, state, placeholderTextColor, ...props }: TextFieldProps) {
  const colors = useThemeColors();

  return (
    <TextInput
      className={cn(textFieldVariants({ size, state }), className)}
      placeholderTextColor={placeholderTextColor ?? colors.muted}
      {...props}
    />
  );
}

export { TextField, textFieldVariants };
export type { TextFieldProps };
