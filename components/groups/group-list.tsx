import { GroupCard } from '@/components/groups/group-card';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useApiAuth } from '@/lib/api-auth-context';
import { useGroupsQuery } from '@/lib/group-queries';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';

function GroupSeparator() {
  return <View className="h-3" />;
}

export function GroupList() {
  const router = useRouter();
  const auth = useApiAuth();
  const [isOpeningGroup, setIsOpeningGroup] = useState(false);
  const navigationLock = useRef(false);
  const hasFocusedOnce = useRef(false);
  const groupsQuery = useGroupsQuery();
  const groups = groupsQuery.data;

  useFocusEffect(
    useCallback(() => {
      navigationLock.current = false;
      setIsOpeningGroup(false);
      if (hasFocusedOnce.current) void groupsQuery.refetch();
      hasFocusedOnce.current = true;
    }, [groupsQuery.refetch])
  );

  if (!clerkPublishableKey) {
    return (
      <View className="flex-1 items-center justify-center gap-2 px-6">
        <Text variant="cardTitle">Sign-in is not configured</Text>
        <Text variant="secondary" className="text-center">
          Add the Clerk publishable key to the app environment to load groups from the API.
        </Text>
      </View>
    );
  }

  if (!auth?.isLoaded || (groupsQuery.isLoading && !groups)) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  if (!auth.userId) {
    return (
      <View className="flex-1 items-center justify-center gap-2 px-6">
        <Text variant="cardTitle">Sign in to view groups</Text>
        <Text variant="secondary" className="text-center">
          Sign in from the You tab, then return here.
        </Text>
      </View>
    );
  }

  if (groupsQuery.error && !groups) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <Text variant="cardTitle">Could not load groups</Text>
        <Text variant="secondary" className="text-center">
          {groupsQuery.error.message}
        </Text>
        <Button variant="outline" size="sm" onPress={() => void groupsQuery.refetch()}>
          <Text variant="emphasis">Try again</Text>
        </Button>
      </View>
    );
  }

  return (
    <FlatList
      data={groups ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <GroupCard
          group={item}
          disabled={isOpeningGroup}
          onPress={() => {
            if (navigationLock.current) return;
            navigationLock.current = true;
            setIsOpeningGroup(true);
            router.push({ pathname: '/groups/[groupId]', params: { groupId: item.id } });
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
