import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { Button } from '@/components/ui/button';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { TextField } from '@/components/ui/text-field';
import { Text } from '@/components/ui/text';
import { useApiAuth } from '@/lib/api-auth-context';
import { useJoinGroupMutation } from '@/lib/group-queries';
import { ApiError, inviteCodeFromInput } from '@/lib/groups-api';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

export default function JoinGroupScreen() {
  const router = useRouter();
  const auth = useApiAuth();
  const joinGroupMutation = useJoinGroupMutation();
  const [inviteInput, setInviteInput] = useState('');
  const joiningLock = useRef(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/groups');
  };

  const handleJoin = async () => {
    if (joiningLock.current) return;
    const inviteCode = inviteCodeFromInput(inviteInput);
    if (!inviteCode) return;
    joiningLock.current = true;
    try {
      const membership = await joinGroupMutation.mutateAsync({
        inviteCode,
        visibility: 'busy_only',
      });
      router.replace({
        pathname: '/groups/[groupId]',
        params: { groupId: membership.groupId, joined: '1' },
      });
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      Alert.alert(
        status === 409
          ? 'Already joined'
          : status === 404
            ? 'Invite not found'
            : 'Could not join group',
        error instanceof Error ? error.message : 'Check the invite and try again.'
      );
      joiningLock.current = false;
    }
  };

  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-6 pt-10">
        <View className="gap-2">
          <ScreenBackButton label="Groups" accessibilityLabel="Back to groups" onPress={goBack} />
          <Text variant="screenTitle">Join a group</Text>
          <Text variant="secondary">Enter a group invite link or its code.</Text>
        </View>

        <View className="gap-2">
          <Text variant="sectionLabel">INVITE LINK OR CODE</Text>
          <TextField
            accessibilityLabel="Group invite link or code"
            value={inviteInput}
            onChangeText={setInviteInput}
            placeholder="Paste invite link or code"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleJoin}
            size="md"
          />
        </View>
      </ScrollView>

      <View className="px-5 pt-2 pb-4">
        <Button
          size="xl"
          className="w-full"
          disabled={
            !inviteInput.trim() ||
            joinGroupMutation.isPending ||
            !clerkPublishableKey ||
            !auth?.isLoaded ||
            !auth.userId
          }
          onPress={handleJoin}>
          <Text variant="emphasis">{joinGroupMutation.isPending ? 'Joining…' : 'Join group'}</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
