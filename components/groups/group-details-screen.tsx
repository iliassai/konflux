import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import {
  GROUP_VISIBILITY_OPTIONS,
  GroupVisibilityOption,
} from '@/components/groups/group-visibility-option';
import { MemberAvatarStack, type AvatarMember } from '@/components/groups/member-avatar-stack';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { Text } from '@/components/ui/text';
import { useApiAuth } from '@/lib/api-auth-context';
import {
  useCreateGroupInviteMutation,
  useGroupQuery,
  useUpdateGroupVisibilityMutation,
} from '@/lib/group-queries';
import type { AvailabilityVisibility } from '@/lib/groups-api';
import { consumePendingGroupInvite } from '@/lib/pending-group-invite';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, Share, View } from 'react-native';
import { GroupInviteLink as GroupInviteLinkView } from './group-invite-link';

const visibilityPreviews: Record<AvailabilityVisibility, string> = {
  hidden: 'They see: Nothing at all. Todos stay private.',
  busy_only: 'They see: Busy times only. Todos stay private.',
  titles: 'They see: Event names and times. Todos stay private.',
  full: 'They see: Names, notes and locations. Todos stay private.',
};

function memberInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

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
  const auth = useApiAuth();
  const groupQuery = useGroupQuery(groupId);
  const createInviteMutation = useCreateGroupInviteMutation(groupId);
  const visibilityMutation = useUpdateGroupVisibilityMutation(groupId);
  const [toastMessage, setToastMessage] = useState('');
  const [inviteLink, setInviteLink] = useState(() => {
    const code = consumePendingGroupInvite(groupId);
    return code ? `https://konflux.app/g/${code}` : '';
  });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasFocusedOnce = useRef(false);
  const group = groupQuery.data;

  useFocusEffect(
    useCallback(() => {
      if (hasFocusedOnce.current) void groupQuery.refetch();
      hasFocusedOnce.current = true;
    }, [groupQuery.refetch])
  );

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

  const createInvite = async () => {
    try {
      const invite = await createInviteMutation.mutateAsync();
      setInviteLink(`https://konflux.app/g/${invite.inviteCode}`);
      showToast('Invite link created');
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'Could not create invite link');
    }
  };

  const copyInviteLink = async () => {
    if (!inviteLink) return;
    await Clipboard.setStringAsync(inviteLink);
    showToast('Invite link copied');
  };

  const shareInviteLink = async () => {
    if (inviteLink) await Share.share({ message: inviteLink });
  };

  const changeVisibility = async (value: AvailabilityVisibility) => {
    if (!group || visibilityMutation.isPending || group.availabilityVisibility === value) return;
    try {
      await visibilityMutation.mutateAsync(value);
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'Could not update visibility');
    }
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/groups');
  };

  if (!clerkPublishableKey) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text variant="secondary">Sign-in is not configured.</Text>
      </View>
    );
  }

  if (!auth?.isLoaded || groupQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  if (!auth.userId) {
    return (
      <View className="flex-1 items-center justify-center gap-2 px-6">
        <Text variant="cardTitle">Sign in to view this group</Text>
        <Text variant="secondary" className="text-center">
          Sign in from the You tab, then return here.
        </Text>
      </View>
    );
  }

  if (groupQuery.error && !group) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Text variant="cardTitle">Could not load group</Text>
        <Text variant="secondary" className="text-center">
          {groupQuery.error.message}
        </Text>
        <Button variant="outline" size="sm" onPress={() => void groupQuery.refetch()}>
          <Text variant="emphasis">Try again</Text>
        </Button>
      </View>
    );
  }

  const groupMembers: AvatarMember[] = (group?.members ?? []).map((member) => ({
    id: member.id,
    name: member.displayName,
    initials: memberInitials(member.displayName),
  }));

  return (
    <ScrollView
      className="bg-background flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerClassName="gap-5 px-5 pb-8 pt-10">
      <ScreenBackButton label="Group" accessibilityLabel="Back to groups" onPress={goBack} />
      {group ? (
        <>
          <View className="gap-3">
            <Text variant="screenTitle">{group.name}</Text>
            <View className="flex-row items-center gap-3">
              <MemberAvatarStack
                members={groupMembers}
                totalMembers={group.memberCount}
                maxVisible={4}
              />
              <Text variant="secondary">
                {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
              </Text>
            </View>
            {inviteLink ? (
              <GroupInviteLinkView
                link={inviteLink}
                onCopy={copyInviteLink}
                onShare={shareInviteLink}
              />
            ) : (
              <Card size="compact" className="gap-2">
                <Text variant="secondary">Create a fresh invite link to share with someone.</Text>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={createInviteMutation.isPending}
                  onPress={createInvite}>
                  <Text variant="emphasis">
                    {createInviteMutation.isPending ? 'Creating…' : 'Create invite link'}
                  </Text>
                </Button>
              </Card>
            )}
          </View>

          <View className="gap-3">
            <Text variant="sectionLabel">What this group sees of you</Text>
            {GROUP_VISIBILITY_OPTIONS.map((option) => (
              <GroupVisibilityOption
                key={option.value}
                option={option}
                selected={group.availabilityVisibility === option.value}
                onSelect={changeVisibility}
              />
            ))}
            {visibilityMutation.isPending ? (
              <Text variant="captionBody">Saving visibility…</Text>
            ) : null}
          </View>

          <Card variant="canvas" size="compact">
            <Text variant="captionBody">{visibilityPreviews[group.availabilityVisibility]}</Text>
          </Card>
        </>
      ) : null}
      {toastMessage ? (
        <View pointerEvents="none" className="absolute right-5 bottom-5 left-5 items-center">
          <View className="bg-foreground rounded-xl px-4 py-3">
            <Text variant="secondaryMedium" className="text-background">
              {toastMessage}
            </Text>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
