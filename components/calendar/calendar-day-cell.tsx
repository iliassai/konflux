import { Text } from '@/components/ui/text';
import { cva } from 'class-variance-authority';
import { Pressable, View } from 'react-native';

const dayButtonVariants = cva('items-center active:opacity-80', {
  variants: {
    layout: {
      week: 'min-w-9 gap-1 rounded-lg px-2 py-2',
      month: 'flex-1 py-1',
    },
  },
});

const monthCellVariants = cva('size-10 items-center justify-center rounded-lg', {
  variants: {
    selected: {
      true: 'bg-primary/20',
      false: '',
    },
  },
});

const weekDayLabelVariants = cva('text-sm', {
  variants: {
    selected: {
      true: 'text-primary',
      false: 'text-muted-foreground',
    },
  },
});

const dayNumberVariants = cva('', {
  variants: {
    layout: {
      week: 'text-lg font-semibold',
      month: 'text-base',
    },
    state: {
      selected: 'font-bold text-primary',
      today: 'font-semibold text-primary',
      outsideMonth: 'text-muted-foreground/50',
      normal: 'text-foreground',
    },
  },
  defaultVariants: {
    layout: 'month',
    state: 'normal',
  },
});

type CalendarDayCellProps = {
  layout: 'week' | 'month';
  day: number;
  weekday?: string;
  selected: boolean;
  today?: boolean;
  outsideMonth?: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

export function CalendarDayCell({
  layout,
  day,
  weekday,
  selected,
  today = false,
  outsideMonth = false,
  accessibilityLabel,
  onPress,
}: CalendarDayCellProps) {
  const numberState = selected ? 'selected' : today ? 'today' : outsideMonth ? 'outsideMonth' : 'normal';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={dayButtonVariants({ layout })}>
      {layout === 'week' && weekday ? (
        <Text className={weekDayLabelVariants({ selected })}>{weekday}</Text>
      ) : null}
      {layout === 'month' ? (
        <View className={monthCellVariants({ selected })}>
          <Text className={dayNumberVariants({ layout, state: numberState })}>{day}</Text>
        </View>
      ) : (
        <Text className={dayNumberVariants({ layout, state: numberState })}>{day}</Text>
      )}
    </Pressable>
  );
}
