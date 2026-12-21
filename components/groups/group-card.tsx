import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { AvailabilityVisibility, GroupSummary } from '@/lib/groups-api';
import { Pressable, View } from 'react-native';

const visibilityLabels: Record<AvailabilityVisibility, string> = {
  hidden: 'Hidden',
  busy_only: 'Busy only',
  titles: 'Titles',
  full: 'Full',
};

function formatNextPlan(startsAt: string) {
  const date = new Date(startsAt);
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(
    date
  );
  return `Next: ${weekday} ${time}`;
}

export function GroupCard({
  group,
  onPress,
  disabled = false,
}: {
  group: GroupSummary;
  onPress: () => void;
  disabled?: boolean;
}) {
  const summary =
    group.pendingPlanCount > 0
      ? `${group.pendingPlanCount} ${group.pendingPlanCount === 1 ? 'plan' : 'plans'} to vote`
      : group.nextConfirmedPlanStartsAt
        ? formatNextPlan(group.nextConfirmedPlanStartsAt)
        : 'No open plans';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${group.name}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={disabled ? 'opacity-70' : 'active:opacity-80'}>
      <Card size="compact" className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="cardTitle" className="flex-1" numberOfLines={1}>
            {group.name}
          </Text>
          {group.pendingPlanCount > 0 && (
            <Badge variant="outline" size="compact">
              <Text variant="captionEmphasis">Voting</Text>
            </Badge>
          )}
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <Text variant="secondary">
            {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
          </Text>
          <Text variant="secondary" numberOfLines={1}>
            {summary}
          </Text>
        </View>
        <Text variant="secondary">
          You show: <Text variant="emphasis">{visibilityLabels[group.availabilityVisibility]}</Text>
        </Text>
      </Card>
    </Pressable>
  );
}
