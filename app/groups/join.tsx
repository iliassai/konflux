import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { TextField } from '@/components/ui/text-field';
import { Text } from '@/components/ui/text';
import { useGroupStore } from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Copy } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

const INVITE_BASE_URL = 'https://konflux.app/g/';

export default function JoinGroupScreen() {
  const router = useRouter();
  const [inviteInput, setInviteInput] = useState('');
  const joinGroup = useGroupStore((state) => state.joinGroup);
  const groups = useGroupStore((state) => state.groups);
  const invites = useGroupStore((state) => state.invites);
  const memberships = useGroupStore((state) => state.memberships);
  const joiningLock = useRef(false);
  const examples = invites
    .filter((invite) => !memberships.some(
      (membership) => membership.groupId === invite.groupId && membership.userId === CURRENT_USER_ID
    ))
    .map((invite) => ({ invite, group: groups.find((group) => group.id === invite.groupId) }))
    .filter((item): item is { invite: typeof invites[number]; group: NonNullable<typeof groups[number]> } =>
      item.group !== undefined
    );

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/groups');
  };

  const handleJoin = () => {
    if (joiningLock.current) return;
    joiningLock.current = true;
    const result = joinGroup(inviteInput);
    joiningLock.current = false;

    if (!result.success) {
      Alert.alert(
        result.reason === 'already_member' ? 'Already joined' : 'Invite not found',
        result.reason === 'already_member'
          ? 'You already belong to this group.'
          : 'Check the invite link or code and try again.'
      );
      return;
    }

    router.replace({ pathname: '/groups/[groupId]', params: { groupId: result.group.id, joined: '1' } });
  };

  const copyInviteLink = async (code: string) => {
    await Clipboard.setStringAsync(`${INVITE_BASE_URL}${code}`);
    Alert.alert('Invite link copied', 'Paste it into the invite field to join this test group.');
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-6 pt-10">
        <View className="gap-2">
          <ScreenBackButton label="Groups" accessibilityLabel="Back to groups" onPress={goBack} />
          <Text variant="screenTitle">Join a group</Text>
          <Text variant="secondary">Enter an invite link or its code.</Text>
        </View>

        <View className="gap-2">
          <Text variant="sectionLabel">INVITE LINK OR CODE</Text>
          <TextField
            accessibilityLabel="Group invite link or code"
            value={inviteInput}
            onChangeText={setInviteInput}
            placeholder="Paste invite link or code"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleJoin}
            size="md"
          />
        </View>

        <View className="gap-3">
          <Text variant="sectionLabel">TEST INVITE LINKS</Text>
          {examples.length ? examples.map(({ invite, group }) => {
            const link = `${INVITE_BASE_URL}${invite.code}`;
            return (
              <Card key={invite.id} size="compact">
                <Text variant="emphasis">{group.name}</Text>
                <View className="flex-row items-center gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Use invite link for ${group.name}`}
                    onPress={() => setInviteInput(link)}
                    className="min-w-0 flex-1">
                    <Text variant="secondary" numberOfLines={1}>{link}</Text>
                  </Pressable>
                  <Button
                    variant="ghost"
                    size="icon"
                    accessibilityLabel={`Copy ${group.name} invite link`}
                    onPress={() => copyInviteLink(invite.code)}
                    className="rounded-lg">
                    <Icon as={Copy} className="size-[17px] text-muted-foreground" />
                  </Button>
                </View>
              </Card>
            );
          }) : (
            <Text variant="secondary">You have joined all the sample groups.</Text>
          )}
        </View>
      </ScrollView>

      <View className="px-5 pb-4 pt-2">
        <Button size="xl" className="w-full" disabled={!inviteInput.trim()} onPress={handleJoin}>
          <Text variant="emphasis">Join group</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
