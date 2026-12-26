import { cva } from 'class-variance-authority';

const modalBackdropVariants = cva('flex-1', {
  variants: {
    alignment: {
      bottom: 'justify-end',
      center: 'items-center justify-center px-5',
    },
    strength: {
      light: 'bg-scrim/25',
      default: 'bg-scrim/30',
      strong: 'bg-scrim/40',
    },
  },
  defaultVariants: {
    alignment: 'bottom',
    strength: 'default',
  },
});

const modalSurfaceVariants = cva('bg-background', {
  variants: {
    variant: {
      sheet: 'gap-3 rounded-t-2xl px-5 pt-5 pb-8',
      largeSheet: 'max-h-[85%] rounded-t-3xl px-5 pt-4 pb-8',
      formSheet: 'max-h-[92%] rounded-t-3xl',
      formDialog: 'max-h-[94%] w-full max-w-md rounded-3xl',
      dialog: 'w-full max-w-sm rounded-2xl px-3 pt-4 pb-5',
    },
  },
  defaultVariants: {
    variant: 'sheet',
  },
});

export { modalBackdropVariants, modalSurfaceVariants };
