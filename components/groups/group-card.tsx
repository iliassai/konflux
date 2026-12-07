import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { AvailabilityVisibility, Group, GroupMember } from '@/lib/group-store';
import { MemberAvatarStack } from '@/components/groups/member-avatar-stack';
import { Pressable, View } from 'react-native';

export type GroupCardData = {
  group: Group;
  members: GroupMember[];
  totalMembers: number;
  visibility: AvailabilityVisibility;
  pendingVoteCount: number;
  nextPlanLabel: string | null;
};

const visibilityLabels: Record<AvailabilityVisibility, string> = {
  hidden: 'Hidden',
  busy_only: 'Busy only',
  titles: 'Titles',
  full: 'Full',
};

export function GroupCard({
  data,
  onPress,
  disabled = false,
}: {
  data: GroupCardData;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { group, members, totalMembers, visibility, pendingVoteCount, nextPlanLabel } = data;
  const summary = pendingVoteCount > 0
    ? `${pendingVoteCount} ${pendingVoteCount === 1 ? 'plan' : 'plans'} to vote`
    : nextPlanLabel ?? 'No open plans';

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
          <Text variant="cardTitle" className="flex-1" numberOfLines={1}>{group.name}</Text>
          {pendingVoteCount > 0 && (
            <Badge variant="outline" size="compact">
              <Text variant="caption" className="font-semibold">Voting</Text>
            </Badge>
          )}
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <MemberAvatarStack members={members} totalMembers={totalMembers} />
          <Text variant="secondary" numberOfLines={1}>{summary}</Text>
        </View>
        <Text variant="secondary">
          You show: <Text variant="emphasis">{visibilityLabels[visibility]}</Text>
        </Text>
      </Card>
    </Pressable>
  );
}
