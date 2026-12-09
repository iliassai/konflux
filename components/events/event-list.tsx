import { EventCard } from '@/components/events/event-card';
import { getEventDateKey, useEventStore } from '@/lib/event-store';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export function EventList({ date }: { date: Date }) {
  const events = useEventStore((state) => state.events);
  const dateKey = toCalendarDateKey(date);
  const dayEvents = events.filter((event) => getEventDateKey(event) === dateKey);

  return (
    <View className="w-full gap-3">
      {dayEvents.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
      {dayEvents.length === 0 ? (
        <Text variant="secondary">No events on this day.</Text>
      ) : null}
    </View>
  );
}
