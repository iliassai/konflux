import { CalendarDayCell } from '@/components/calendar/calendar-day-cell';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { addDays, addMonths, startOfWeek, toCalendarDateKey } from '@/lib/calendar-dates';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

type MonthDateSelectorProps = {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  eventDateKeys: ReadonlySet<string>;
};

const weekdayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function MonthDateSelector({
  selectedDate,
  onDateChange,
  eventDateKeys,
}: MonthDateSelectorProps) {
  const firstOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const gridStart = startOfWeek(firstOfMonth);
  const dates = Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));

  const changeMonth = (amount: number) => onDateChange(addMonths(selectedDate, amount));

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Button
          variant="ghost"
          size="back"
          accessibilityLabel="Previous month"
          onPress={() => changeMonth(-1)}
          className="size-9 px-0 py-0">
          <Icon as={ChevronLeft} className="text-muted-foreground size-5" />
        </Button>
        <Text variant="emphasis">
          {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
            selectedDate
          )}
        </Text>
        <Button
          variant="ghost"
          size="back"
          accessibilityLabel="Next month"
          onPress={() => changeMonth(1)}
          className="size-9 px-0 py-0">
          <Icon as={ChevronRight} className="text-muted-foreground size-5" />
        </Button>
      </View>

      <View className="flex-row">
        {weekdayLetters.map((letter, index) => (
          <View key={`${letter}-${index}`} className="flex-1 items-center py-1">
            <Text variant="secondaryMedium">{letter}</Text>
          </View>
        ))}
      </View>

      <View className="gap-1">
        {Array.from({ length: 6 }, (_, weekIndex) => (
          <View key={weekIndex} className="flex-row">
            {dates.slice(weekIndex * 7, weekIndex * 7 + 7).map((date) => {
              const selected = date.toDateString() === selectedDate.toDateString();
              const inCurrentMonth = date.getMonth() === selectedDate.getMonth();
              const isToday = date.toDateString() === new Date().toDateString();

              return (
                <CalendarDayCell
                  layout="month"
                  key={date.toISOString()}
                  day={date.getDate()}
                  selected={selected}
                  today={isToday}
                  outsideMonth={!inCurrentMonth}
                  hasEvent={eventDateKeys.has(toCalendarDateKey(date))}
                  accessibilityLabel={new Intl.DateTimeFormat('en-US', {
                    dateStyle: 'full',
                  }).format(date)}
                  onPress={() => onDateChange(date)}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
