import { EventCard } from '@/components/events/event-card';
import { useEventStore } from '@/lib/event-store';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export function EventList({ date }: { date: Date }) {
  const events = useEventStore((state) => state.events);
  const dayEvents = events.filter((event) => event.date === toCalendarDateKey(date));

  return (
    <View className="w-full gap-3">
      {dayEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
      {dayEvents.length === 0 ? (
        <Text className="text-sm text-muted-foreground">No events on this day.</Text>
      ) : null}
    </View>
  );
}
