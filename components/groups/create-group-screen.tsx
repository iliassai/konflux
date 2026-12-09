import { Button } from '@/components/ui/button';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { TextField } from '@/components/ui/text-field';
import { Text } from '@/components/ui/text';
import { useGroupStore, type AvailabilityVisibility } from '@/lib/group-store';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { GroupVisibilitySelector } from './group-visibility-selector';

function SectionLabel({ children }: { children: string }) {
  return <Text variant="sectionLabel">{children}</Text>;
}

export function CreateGroupScreen() {
  const createGroup = useGroupStore((state) => state.createGroup);
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState<AvailabilityVisibility>('busy_only');
  const creationLock = useRef(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/groups');
  };

  const handleCreateGroup = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Add a group name', 'Enter a name before creating the group.');
      return;
    }

    if (creationLock.current) return;
    creationLock.current = true;
    const result = createGroup(trimmedName, visibility);
    if (!result.success) {
      creationLock.current = false;
      Alert.alert('Check the group name', 'Use a group name with 1 to 40 characters.');
      return;
    }
    const { group } = result;
    router.replace({ pathname: '/groups/[groupId]', params: { groupId: group.id, created: '1' } });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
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
            maxLength={40}
            returnKeyType="done"
            size="md"
          />
        </View>

        <View className="gap-2">
          <SectionLabel>WHAT THIS GROUP SEES OF YOU</SectionLabel>
          <GroupVisibilitySelector value={visibility} onChange={setVisibility} />
        </View>
      </ScrollView>

      <View className="px-5 pb-4 pt-2">
        <Button
          size="xl"
          className="w-full"
          disabled={!name.trim()}
          onPress={handleCreateGroup}>
          <Text variant="emphasis">Create group</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
