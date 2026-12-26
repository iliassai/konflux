import { Text } from '@/components/ui/text';
import { cva } from 'class-variance-authority';
import { Pressable, View } from 'react-native';

const dayButtonVariants = cva('items-center active:opacity-80', {
  variants: {
    layout: {
      week: 'min-w-9 gap-1 rounded-lg py-2',
      month: 'flex-1 py-1',
    },
  },
});

const dayNumberContainerVariants = cva('relative items-center justify-center rounded-lg', {
  variants: {
    layout: {
      week: 'size-9',
      month: 'size-10',
    },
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
      selected: 'text-primary font-bold',
      today: 'text-primary font-semibold',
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
  hasEvent?: boolean;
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
  hasEvent = false,
  accessibilityLabel,
  onPress,
}: CalendarDayCellProps) {
  const numberState = selected
    ? 'selected'
    : today
      ? 'today'
      : outsideMonth
        ? 'outsideMonth'
        : 'normal';
  const accessibleLabel = hasEvent
    ? `${accessibilityLabel}, has a calendar item`
    : accessibilityLabel;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibleLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={dayButtonVariants({ layout })}>
      {layout === 'week' && weekday ? (
        <Text className={weekDayLabelVariants({ selected })}>{weekday}</Text>
      ) : null}
      <View className={dayNumberContainerVariants({ layout, selected })}>
        <Text className={dayNumberVariants({ layout, state: numberState })}>{day}</Text>
        {hasEvent ? (
          <View
            className="bg-destructive border-background absolute -top-0.5 -right-0.5 size-2 rounded-full border"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        ) : null}
      </View>
    </Pressable>
  );
}
