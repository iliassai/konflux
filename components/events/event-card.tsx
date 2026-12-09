import { Card, CardContent } from '@/components/ui/card';
import { EventAccent } from '@/components/events/event-accent';
import { Text } from '@/components/ui/text';
import type { CalendarEvent } from '@/lib/event-store';
import { View } from 'react-native';

type EventCardProps = {
  event: CalendarEvent;
};

export function EventCard({ event }: EventCardProps) {
  const timeLabel = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(event.startsAt));

  return (
    <Card size="flush" className="rounded-md">
      <CardContent size="compact" className="flex-row items-center gap-3">
        <EventAccent accent={event.accent} />
        <View className="flex-1 gap-0.5">
          <Text variant="cardTitle">{event.title}</Text>
          {event.detail ? <Text variant="secondary">{event.detail}</Text> : null}
        </View>
        <Text variant="secondary">{timeLabel}</Text>
      </CardContent>
    </Card>
  );
}
