import { EventCard } from '@/components/events/event-card';
import { Text } from '@/components/ui/text';
import { useGroupsQuery } from '@/lib/group-queries';
import { useCalendarItemsQuery } from '@/lib/calendar-queries';
import { Button } from '@/components/ui/button';
import { View } from 'react-native';
import { useApiAuth } from '@/lib/api-auth-context';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';

export function EventList({ date }: { date: Date }) {
  const auth = useApiAuth();
  const itemsQuery = useCalendarItemsQuery(date);
  const groupsQuery = useGroupsQuery();
  const groupNames = new Map((groupsQuery.data ?? []).map((group) => [group.id, group.name]));
  const items = itemsQuery.data ?? [];

  if (!clerkPublishableKey) {
    return <Text variant="secondary">Add the Clerk publishable key to connect calendar data.</Text>;
  }
  if (!auth?.isLoaded) return <Text variant="secondary">Loading account…</Text>;
  if (!auth.userId) return <Text variant="secondary">Sign in to load calendar events.</Text>;

  if (itemsQuery.isLoading) {
    return <Text variant="secondary">Loading calendar items…</Text>;
  }

  if (itemsQuery.isError) {
    return (
      <View className="gap-2">
        <Text variant="bodySecondary">
          {itemsQuery.error instanceof Error
            ? itemsQuery.error.message
            : 'Could not load calendar items.'}
        </Text>
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onPress={() => void itemsQuery.refetch()}>
          <Text>Retry</Text>
        </Button>
      </View>
    );
  }

  if (!items.length) return <Text variant="secondary">No events on this day.</Text>;

  return (
    <View className="w-full gap-3">
      {items.map((item) => (
        <EventCard
          key={`${item.sourceType}:${item.sourceId}`}
          event={{
            id: item.id,
            title: item.title,
            startsAt: item.startsAt,
            sourceType: item.sourceType,
            details:
              item.sourceType === 'confirmed_plan' && item.groupId
                ? `${groupNames.get(item.groupId) ?? 'Group'} · confirmed plan`
                : item.details,
          }}
        />
      ))}
    </View>
  );
}
