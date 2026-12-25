import { PlanCard } from '@/components/plans/plan-card';
import type { PlanListView } from '@/components/plans/plan-view-toggle';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useAllGroupPlansQuery } from '@/lib/plan-queries';
import { useRouter } from 'expo-router';
import { FlatList, View } from 'react-native';
import { useApiAuth } from '@/lib/api-auth-context';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';

function PlanSeparator() {
  return <View className="h-3" />;
}

export function PlanList({ view }: { view: PlanListView }) {
  const router = useRouter();
  const auth = useApiAuth();
  const query = useAllGroupPlansQuery();
  const groupNames = new Map(query.groups.map((group) => [group.id, group.name]));
  const planData = query.data
    .filter((plan) =>
      view === 'confirmed'
        ? plan.status === 'confirmed'
        : plan.status === 'draft' || plan.status === 'voting'
    )
    .map((plan) => ({
      plan,
      groupName: groupNames.get(plan.groupId) ?? 'Group',
      answeredCount: plan.responseCount,
      memberCount: plan.participantCount,
    }));

  if (!clerkPublishableKey) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text variant="secondary" className="text-center">
          Add the Clerk publishable key to load plans.
        </Text>
      </View>
    );
  }
  if (!auth?.isLoaded) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text variant="secondary">Loading account…</Text>
      </View>
    );
  }
  if (!auth.userId) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text variant="secondary" className="text-center">
          Sign in from the You tab to view your plans.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={planData}
      keyExtractor={(item) => item.plan.id}
      renderItem={({ item }) => (
        <PlanCard
          data={item}
          onPress={() =>
            router.push({ pathname: '/plans/[planId]', params: { planId: item.plan.id } })
          }
        />
      )}
      ItemSeparatorComponent={PlanSeparator}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16, flexGrow: 1 }}
      ListHeaderComponent={
        query.isError ? (
          <View className="gap-2 pb-4">
            <Text variant="bodySecondary">
              Could not load plans. Check your connection and retry.
            </Text>
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onPress={() => void query.refetch()}>
              <Text>Retry</Text>
            </Button>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View className="flex-1 items-center justify-center gap-1 py-12">
          <Text variant="cardTitle">
            {query.isLoading
              ? 'Loading plans…'
              : query.isError
                ? 'Plans unavailable'
                : `No ${view} plans`}
          </Text>
          {!query.isLoading && !query.isError ? (
            <Text variant="secondary" className="text-center">
              New group plans will show up here.
            </Text>
          ) : null}
        </View>
      }
    />
  );
}
