import { Card, CardContent } from '@/components/ui/card';
import { EventAccent } from '@/components/events/event-accent';
import { Text } from '@/components/ui/text';
import { View } from 'react-native';

export type EventCardItem = {
  id: string;
  title: string;
  details: string | null;
  startsAt: string;
  sourceType: 'event' | 'confirmed_plan';
};

type EventCardProps = {
  event: EventCardItem;
};

export function EventCard({ event }: EventCardProps) {
  const timeLabel = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(event.startsAt));

  return (
    <Card size="flush" className="rounded-md">
      <CardContent size="compact" className="flex-row items-center gap-3">
        <EventAccent accent={event.sourceType === 'confirmed_plan' ? 'positive' : 'primary'} />
        <View className="flex-1 gap-0.5">
          <Text variant="cardTitle">{event.title}</Text>
          {event.details ? <Text variant="secondary">{event.details}</Text> : null}
        </View>
        <Text variant="secondary">{timeLabel}</Text>
      </CardContent>
    </Card>
  );
}
