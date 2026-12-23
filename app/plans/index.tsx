import { PlanList } from '@/components/plans/plan-list';
import { PlanViewToggle, type PlanListView } from '@/components/plans/plan-view-toggle';
import { Button } from '@/components/ui/button';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { Text } from '@/components/ui/text';
import { useAllGroupPlansQuery } from '@/lib/plan-queries';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

export default function PlansScreen() {
  const router = useRouter();
  const [view, setView] = useState<PlanListView>('open');
  const plansQuery = useAllGroupPlansQuery();
  const openPlanCount = plansQuery.data.filter(
    (plan) => plan.status === 'draft' || plan.status === 'voting'
  ).length;

  return (
    <View className="bg-background flex-1">
      <View className="gap-5 px-5 pt-10 pb-3">
        <ScreenHeading
          eyebrow={`${plansQuery.isLoading ? '…' : openPlanCount} open`}
          title="Plans"
        />
        <PlanViewToggle value={view} onChange={setView} />
      </View>
      <PlanList view={view} />
      <View className="px-5 pt-2 pb-4">
        <Button size="xl" className="w-full" onPress={() => router.push('/plans/propose')}>
          <Text variant="emphasis">+ New plan</Text>
        </Button>
      </View>
    </View>
  );
}
