import { GroupCard, type GroupCardData } from '@/components/groups/group-card';
import { Text } from '@/components/ui/text';
import {
  getGroupMemberIds,
  useGroupStore,
  type GroupMember,
} from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import { usePlanStore } from '@/lib/plan-store';
import { FlatList, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

function formatNextPlan(startsAt: string) {
  const date = new Date(startsAt);
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
  return `Next: ${weekday} ${time}`;
}

function GroupSeparator() {
  return <View className="h-3" />;
}

export function GroupList() {
  const router = useRouter();
  const navigationLock = useRef(false);
  const [isOpeningGroup, setIsOpeningGroup] = useState(false);

  useFocusEffect(
    useCallback(() => {
      navigationLock.current = false;
      setIsOpeningGroup(false);
    }, [])
  );

  const groups = useGroupStore((state) => state.groups);
  const members = useGroupStore((state) => state.members);
  const memberships = useGroupStore((state) => state.memberships);
  const plans = usePlanStore((state) => state.plans);
  const responses = usePlanStore((state) => state.responses);
  const joinedGroupIds = new Set(
    memberships.filter((item) => item.userId === CURRENT_USER_ID).map((item) => item.groupId)
  );

  const memberById = new Map(members.map((member) => [member.id, member]));

  const cardData: GroupCardData[] = groups.filter((group) => joinedGroupIds.has(group.id)).map((group) => {
    const groupPlans = plans.filter((plan) => plan.groupId === group.id);
    const pendingVoteCount = groupPlans.filter((plan) =>
      plan.status === 'voting' &&
      !responses.some((response) => response.planId === plan.id && response.memberId === CURRENT_USER_ID)
    ).length;
    const nextPlan = groupPlans
      .filter((plan) => plan.status === 'confirmed')
      .flatMap((plan) => {
        const slot = plan.slots.find((item) => item.id === plan.confirmedSlotId);
        return slot ? [{ startsAt: slot.startsAt }] : [];
      })
      .filter((plan) => new Date(plan.startsAt) >= new Date())
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
    const membership = memberships.find((item) =>
      item.groupId === group.id && item.userId === CURRENT_USER_ID
    );
    const memberIds = getGroupMemberIds(memberships, group.id);
    const groupMembers = memberIds
      .map((id) => memberById.get(id))
      .filter((member): member is GroupMember => member !== undefined);

    return {
      group,
      members: groupMembers,
      totalMembers: memberIds.length,
      visibility: membership?.availabilityVisibility ?? 'busy_only',
      pendingVoteCount,
      nextPlanLabel: nextPlan?.startsAt ? formatNextPlan(nextPlan.startsAt) : null,
    };
  });

  return (
    <FlatList
      data={cardData}
      keyExtractor={(item) => item.group.id}
      renderItem={({ item }) => (
        <GroupCard
          data={item}
          disabled={isOpeningGroup}
          onPress={() => {
            if (navigationLock.current) return;
            navigationLock.current = true;
            setIsOpeningGroup(true);
            router.push({ pathname: '/groups/[groupId]', params: { groupId: item.group.id } });
          }}
        />
      )}
      ItemSeparatorComponent={GroupSeparator}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 16 }}
      ListEmptyComponent={
        <View className="items-center py-12">
          <Text variant="cardTitle">No groups yet</Text>
          <Text variant="secondary" className="mt-1 text-center">
            Create a group or join one with an invite code.
          </Text>
        </View>
      }
    />
  );
}
