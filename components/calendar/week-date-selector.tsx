import { CalendarDayCell } from '@/components/calendar/calendar-day-cell';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { addDays, startOfWeek, toCalendarDateKey } from '@/lib/calendar-dates';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

type WeekDateSelectorProps = {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  eventDateKeys: ReadonlySet<string>;
};

const weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function WeekDateSelector({
  selectedDate,
  onDateChange,
  eventDateKeys,
}: WeekDateSelectorProps) {
  const weekStart = startOfWeek(selectedDate);
  const dates = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

  return (
    <View className="w-full flex-row items-center justify-center gap-1">
      <Button
        variant="ghost"
        size="back"
        accessibilityLabel="Previous week"
        onPress={() => onDateChange(addDays(selectedDate, -7))}
        className="size-8 px-0 py-0">
        <Icon as={ChevronLeft} className="text-muted-foreground size-[18px]" />
      </Button>
      {dates.map((date) => {
        const selected = date.toDateString() === selectedDate.toDateString();

        return (
          <CalendarDayCell
            layout="week"
            key={date.toISOString()}
            day={date.getDate()}
            weekday={weekdayLetters[date.getDay()]}
            selected={selected}
            hasEvent={eventDateKeys.has(toCalendarDateKey(date))}
            accessibilityLabel={new Intl.DateTimeFormat(undefined, {
              dateStyle: 'full',
            }).format(date)}
            onPress={() => onDateChange(date)}
          />
        );
      })}
      <Button
        variant="ghost"
        size="back"
        accessibilityLabel="Next week"
        onPress={() => onDateChange(addDays(selectedDate, 7))}
        className="size-8 px-0 py-0">
        <Icon as={ChevronRight} className="text-muted-foreground size-[18px]" />
      </Button>
    </View>
  );
}
