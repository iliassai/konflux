import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { Plan, PlanSlot } from '@/lib/plan-store';
import { Pressable, View } from 'react-native';

export type PlanCardData = {
  plan: Plan;
  groupName: string;
  answeredCount: number;
  memberCount: number;
};

function formatDuration(durationMinutes: number) {
  const hours = durationMinutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

function formatSlot(slot: PlanSlot) {
  const date = new Date(slot.startsAt);
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
  return `${weekday} ${time}`;
}

export function PlanCard({ data, onPress }: { data: PlanCardData; onPress: () => void }) {
  const { plan, groupName, answeredCount, memberCount } = data;
  const confirmedSlot = plan.slots.find((slot) => slot.id === plan.confirmedSlotId);
  const statusLabel = plan.status === 'voting'
    ? 'Voting'
    : plan.status === 'draft'
      ? 'Pick slots'
      : 'Confirmed';
  const summary = plan.status === 'voting'
    ? `${answeredCount} of ${memberCount} answered · ${plan.slots.length} slots`
    : plan.status === 'draft'
      ? 'Draft, nothing sent yet'
      : confirmedSlot
        ? `Scheduled · ${formatSlot(confirmedSlot)}`
        : 'Confirmed';

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`View ${plan.title}`} onPress={onPress} className="gap-1.5 active:opacity-80">
      <Card size="compact" className="flex-row items-center justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="emphasis" numberOfLines={1}>{plan.title}</Text>
          <Text variant="secondary" numberOfLines={1}>
            {groupName} · {formatDuration(plan.durationMinutes)}
          </Text>
        </View>
        <Text className="text-sm font-semibold text-muted-foreground">{statusLabel}</Text>
      </Card>
      <Text className="px-1 text-sm text-muted-foreground">{summary}</Text>
    </Pressable>
  );
}
