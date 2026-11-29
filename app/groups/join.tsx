import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { CURRENT_USER_ID, useGroupStore } from '@/lib/group-store';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { ChevronLeft, Copy } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useUniwind } from 'uniwind';

const INVITE_BASE_URL = 'https://konflux.app/g/';

export default function JoinGroupScreen() {
  const { theme } = useUniwind();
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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to groups"
            onPress={goBack}
            hitSlop={8}
            className="-ml-1 flex-row items-center gap-1 self-start py-1">
            <ChevronLeft size={20} color="#5D6982" />
            <Text className="text-sm text-muted-foreground">Groups</Text>
          </Pressable>
          <Text className="text-3xl font-bold">Join a group</Text>
          <Text className="text-sm text-muted-foreground">Enter an invite link or its code.</Text>
        </View>

        <View className="gap-2">
          <Text className="text-sm font-semibold tracking-wider text-muted-foreground">INVITE LINK OR CODE</Text>
          <TextInput
            accessibilityLabel="Group invite link or code"
            value={inviteInput}
            onChangeText={setInviteInput}
            placeholder="Paste invite link or code"
            placeholderTextColor={theme === 'dark' ? '#A6AFC0' : '#5D6982'}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={handleJoin}
            className="h-14 rounded-2xl border border-border bg-card px-4 text-base font-medium text-foreground"
          />
        </View>

        <View className="gap-3">
          <Text className="text-sm font-semibold tracking-wider text-muted-foreground">TEST INVITE LINKS</Text>
          {examples.length ? examples.map(({ invite, group }) => {
            const link = `${INVITE_BASE_URL}${invite.code}`;
            return (
              <Card key={invite.id} className="gap-2 rounded-xl border border-border bg-card px-3 py-3 shadow-none">
                <Text className="text-base font-semibold">{group.name}</Text>
                <View className="flex-row items-center gap-2">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Use invite link for ${group.name}`}
                    onPress={() => setInviteInput(link)}
                    className="min-w-0 flex-1">
                    <Text className="text-sm text-muted-foreground" numberOfLines={1}>{link}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Copy ${group.name} invite link`}
                    hitSlop={5}
                    onPress={() => copyInviteLink(invite.code)}
                    className="size-9 items-center justify-center rounded-lg active:bg-accent">
                    <Copy size={17} color="#5D6982" />
                  </Pressable>
                </View>
              </Card>
            );
          }) : (
            <Text className="text-sm text-muted-foreground">You have joined all the sample groups.</Text>
          )}
        </View>
      </ScrollView>

      <View className="px-5 pb-4 pt-2">
        <Button size="lg" className="h-14 w-full rounded-2xl" disabled={!inviteInput.trim()} onPress={handleJoin}>
          <Text className="text-base font-semibold">Join group</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
