import {
  GROUP_VISIBILITY_OPTIONS,
  GroupVisibilityOption,
} from '@/components/groups/group-visibility-option';
import { MemberAvatarStack } from '@/components/groups/member-avatar-stack';
import { Card } from '@/components/ui/card';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { Text } from '@/components/ui/text';
import { getGroupMemberIds, useGroupStore, type AvailabilityVisibility, type GroupMember } from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Share, View } from 'react-native';
import { GroupInviteLink } from './group-invite-link';

const visibilityPreviews: Record<AvailabilityVisibility, string> = {
  hidden: 'They see: Nothing at all. Todos stay private.',
  busy_only: 'They see: Busy · Tue 14:00–16:00. Todos stay private.',
  titles: 'They see: Project meeting · Tue 14:00–16:00. Todos stay private.',
  full: 'They see: Project meeting, notes and location · Tue 14:00–16:00. Todos stay private.',
};

export function GroupDetailsScreen({
  groupId,
  showCreatedToast = false,
  showJoinedToast = false,
}: {
  groupId: string;
  showCreatedToast?: boolean;
  showJoinedToast?: boolean;
}) {
  const router = useRouter();
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const group = useGroupStore((state) => state.groups.find((item) => item.id === groupId));
  const invite = useGroupStore((state) => state.invites.find((item) => item.groupId === groupId));
  const members = useGroupStore((state) => state.members);
  const memberships = useGroupStore((state) => state.memberships);
  const membership = useGroupStore((state) =>
    state.memberships.find((item) => item.groupId === groupId && item.userId === CURRENT_USER_ID)
  );
  const setAvailabilityVisibility = useGroupStore((state) => state.setAvailabilityVisibility);
  const visibility = membership?.availabilityVisibility ?? 'busy_only';
  const inviteLink = invite ? `https://konflux.app/g/${invite.code}` : '';

  const showToast = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = setTimeout(() => setToastMessage(''), 2400);
  }, []);

  useEffect(() => {
    if (showCreatedToast) showToast('Group created successfully');
    else if (showJoinedToast) showToast('You joined the group');
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [showCreatedToast, showJoinedToast, showToast]);

  const copyInviteLink = async () => {
    await Clipboard.setStringAsync(inviteLink);
    showToast('Invite link copied');
  };

  const shareInviteLink = async () => {
    await Share.share({ message: inviteLink });
  };

  const groupMemberIds = group ? getGroupMemberIds(memberships, group.id) : [];
  const groupMembers = groupMemberIds
    .map((id) => members.find((member) => member.id === id))
    .filter((member): member is GroupMember => member !== undefined) ?? [];

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/groups');
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-5 px-5 pb-8 pt-10">
      <ScreenBackButton label="Group" accessibilityLabel="Back to groups" onPress={goBack} />

      {group ? (
        <>
          <View className="gap-3">
            <Text variant="screenTitle">{group.name}</Text>
            <View className="flex-row items-center gap-3">
              <MemberAvatarStack members={groupMembers} totalMembers={groupMemberIds.length} maxVisible={4} />
              <Text variant="secondary">{groupMemberIds.length} members</Text>
            </View>
            {inviteLink ? (
              <GroupInviteLink link={inviteLink} onCopy={copyInviteLink} onShare={shareInviteLink} />
            ) : null}
          </View>

          <View className="gap-3">
            <Text variant="sectionLabel">
              What this group sees of you
            </Text>
            {GROUP_VISIBILITY_OPTIONS.map((option) => (
              <GroupVisibilityOption
                key={option.value}
                option={option}
                selected={visibility === option.value}
                onSelect={(value) => setAvailabilityVisibility(group.id, CURRENT_USER_ID, value)}
              />
            ))}
          </View>

          <Card variant="canvas" size="compact">
            <Text variant="captionBody">{visibilityPreviews[visibility]}</Text>
          </Card>
        </>
      ) : (
        <Text variant="secondary">This group could not be found.</Text>
      )}
      {toastMessage ? (
        <View pointerEvents="none" className="absolute bottom-5 left-5 right-5 items-center">
          <View className="rounded-xl bg-foreground px-4 py-3">
            <Text variant="secondaryMedium" className="text-background">{toastMessage}</Text>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
