import { Button } from '@/components/ui/button';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { TextField } from '@/components/ui/text-field';
import { Text } from '@/components/ui/text';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { useApiAuth } from '@/lib/api-auth-context';
import { useCreateGroupMutation } from '@/lib/group-queries';
import type { AvailabilityVisibility } from '@/lib/groups-api';
import { setPendingGroupInvite } from '@/lib/pending-group-invite';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { GroupVisibilitySelector } from './group-visibility-selector';

function SectionLabel({ children }: { children: string }) {
  return <Text variant="sectionLabel">{children}</Text>;
}

export function CreateGroupScreen() {
  const auth = useApiAuth();
  const createGroupMutation = useCreateGroupMutation();
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState<AvailabilityVisibility>('busy_only');
  const creationLock = useRef(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/groups');
  };

  const handleCreateGroup = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Add a group name', 'Enter a name before creating the group.');
      return;
    }

    if (creationLock.current) return;
    creationLock.current = true;
    try {
      const result = await createGroupMutation.mutateAsync({ name: trimmedName, visibility });
      setPendingGroupInvite(result.group.id, result.invite.inviteCode);
      router.replace({
        pathname: '/groups/[groupId]',
        params: { groupId: result.group.id, created: '1' },
      });
    } catch (error) {
      Alert.alert('Could not create group', error instanceof Error ? error.message : 'Try again.');
      creationLock.current = false;
    }
  };

  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-6 pt-10">
        <View className="gap-2">
          <ScreenBackButton label="Group" accessibilityLabel="Back to groups" onPress={goBack} />
          <Text variant="screenTitle">Create</Text>
        </View>

        <View className="gap-2">
          <SectionLabel>GROUP NAME</SectionLabel>
          <TextField
            accessibilityLabel="Group name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Gaming crew"
            maxLength={100}
            returnKeyType="done"
            size="md"
          />
        </View>

        <View className="gap-2">
          <SectionLabel>WHAT THIS GROUP SEES OF YOU</SectionLabel>
          <GroupVisibilitySelector value={visibility} onChange={setVisibility} />
        </View>
      </ScrollView>

      <View className="px-5 pt-2 pb-4">
        <Button
          size="xl"
          className="w-full"
          disabled={
            !name.trim() ||
            createGroupMutation.isPending ||
            !clerkPublishableKey ||
            !auth?.isLoaded ||
            !auth.userId
          }
          onPress={handleCreateGroup}>
          <Text variant="emphasis">
            {createGroupMutation.isPending ? 'Creating…' : 'Create group'}
          </Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
