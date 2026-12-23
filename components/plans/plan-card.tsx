import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { PlanSummary } from '@/lib/plans-api';
import { Pressable, View } from 'react-native';

export type PlanCardData = {
  plan: PlanSummary;
  groupName: string;
  answeredCount: number;
  memberCount: number;
};

function formatDuration(durationMinutes: number) {
  const hours = durationMinutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

export function PlanCard({ data, onPress }: { data: PlanCardData; onPress: () => void }) {
  const { plan, groupName, answeredCount, memberCount } = data;
  const statusLabel =
    plan.status === 'voting' ? 'Voting' : plan.status === 'draft' ? 'Pick slots' : 'Confirmed';
  const summary =
    plan.status === 'voting'
      ? `${answeredCount} of ${memberCount} answered · ${plan.slotCount} slots`
      : plan.status === 'draft'
        ? 'Draft, nothing sent yet'
        : 'Confirmed';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${plan.title}`}
      onPress={onPress}
      className="gap-1.5 active:opacity-80">
      <Card size="compact" className="flex-row items-center justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="emphasis" numberOfLines={1}>
            {plan.title}
          </Text>
          <Text variant="secondary" numberOfLines={1}>
            {groupName} · {formatDuration(plan.durationMinutes)}
          </Text>
        </View>
        <Text variant="status">{statusLabel}</Text>
      </Card>
      <Text variant="secondary" className="px-1">
        {summary}
      </Text>
    </Pressable>
  );
}
