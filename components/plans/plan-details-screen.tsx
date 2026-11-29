import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { CURRENT_USER_ID, useGroupStore } from '@/lib/group-store';
import { usePlanStore } from '@/lib/plan-store';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, ChevronLeft, Clock3 } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, View } from 'react-native';

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function formatDuration(minutes: number) {
  const hours = minutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

export function PlanDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ planId?: string | string[] }>();
  const planId = getParam(params.planId) ?? '';
  const plan = usePlanStore((state) => state.plans.find((item) => item.id === planId));
  const responses = usePlanStore((state) => state.responses);
  const confirmPlan = usePlanStore((state) => state.confirmPlan);
  const groups = useGroupStore((state) => state.groups);
  const memberships = useGroupStore((state) => state.memberships);
  const members = useGroupStore((state) => state.members);
  const group = plan ? groups.find((item) => item.id === plan.groupId) : undefined;
  const memberIds = group
    ? [...new Set([
        ...group.memberIds,
        ...memberships.filter((membership) => membership.groupId === group.id).map((membership) => membership.userId),
      ])]
    : [];
  const groupResponses = plan
    ? responses.filter((response) => response.planId === plan.id && memberIds.includes(response.memberId))
    : [];
  const respondedMemberIds = new Set(groupResponses.map((response) => response.memberId));
  const isCreator = plan?.createdBy === CURRENT_USER_ID;
  const creatorName = plan
    ? members.find((member) => member.id === plan.createdBy)?.name ?? (isCreator ? 'You' : 'the plan creator')
    : 'the plan creator';
  const confirmedSlot = plan?.slots.find((slot) => slot.id === plan.confirmedSlotId);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/plans');
  };

  const requestConfirmation = (slotId: string, slotLabel: string) => {
    if (!plan || !isCreator || plan.status !== 'voting') return;
    Alert.alert(
      'Confirm this time?',
      `${slotLabel} will be added to the calendar for ${group?.name ?? 'the group'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm time',
          onPress: () => {
            const confirmed = confirmPlan(plan.id, slotId, CURRENT_USER_ID);
            if (!confirmed) Alert.alert('Could not confirm', 'This plan may already be confirmed.');
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-8 pt-10">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to plans"
          onPress={goBack}
          hitSlop={8}
          className="-ml-1 flex-row items-center gap-1 self-start py-1">
          <ChevronLeft size={20} color="#5D6982" />
          <Text className="text-sm text-muted-foreground">Plans</Text>
        </Pressable>

        {plan ? (
          <>
            <View className="gap-1">
              <Text className="text-3xl font-bold">{plan.title}</Text>
              <Text className="text-sm text-muted-foreground">
                {group?.name ?? 'Group'} · {formatDuration(plan.durationMinutes)} · {plan.status === 'confirmed' ? 'Confirmed' : plan.status === 'voting' ? 'Voting' : 'Draft'}
              </Text>
            </View>

            {plan.status === 'voting' ? (
              <Card className="gap-1 rounded-xl border border-border bg-card px-4 py-3 shadow-none">
                <Text className="font-semibold">
                  {respondedMemberIds.size} of {memberIds.length} members responded
                </Text>
                <Text className="text-sm text-muted-foreground">
                  {Math.max(0, memberIds.length - respondedMemberIds.size)} still to vote · Created by {creatorName}
                </Text>
              </Card>
            ) : null}

            {confirmedSlot ? (
              <Card className="flex-row items-center gap-3 rounded-xl border border-positive bg-positive/10 px-4 py-3 shadow-none">
                <Check size={20} color="#556F3F" />
                <View className="flex-1 gap-0.5">
                  <Text className="font-semibold">Time confirmed</Text>
                  <Text className="text-sm text-muted-foreground">
                    {formatDate(confirmedSlot.startsAt)} · {formatTime(confirmedSlot.startsAt)}–{formatTime(confirmedSlot.endsAt)}
                  </Text>
                </View>
              </Card>
            ) : null}

            {plan.slots.length ? (
              <View className="gap-3">
                <View className="gap-1">
                  <Text className="text-base font-semibold">Vote results</Text>
                  <Text className="text-sm text-muted-foreground">
                    Members can choose every time that works for them. Vote totals don’t show who selected each time.
                  </Text>
                </View>
                {plan.slots.map((slot) => {
                  const voteCount = groupResponses.filter((response) => response.availableSlotIds.includes(slot.id)).length;
                  const isConfirmed = slot.id === plan.confirmedSlotId;
                  const selectedByCurrentUser = groupResponses.some(
                    (response) => response.memberId === CURRENT_USER_ID && response.availableSlotIds.includes(slot.id)
                  );
                  const slotLabel = `${formatDate(slot.startsAt)}, ${formatTime(slot.startsAt)}–${formatTime(slot.endsAt)}`;
                  return (
                    <Card
                      key={slot.id}
                      className={`gap-3 rounded-xl border px-4 py-3 shadow-none ${isConfirmed ? 'border-positive bg-positive/10' : 'border-border bg-card'}`}>
                      <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1 gap-1">
                          <Text className="font-semibold">{formatDate(slot.startsAt)}</Text>
                          <View className="flex-row items-center gap-1.5">
                            <Clock3 size={14} color="#5D6982" />
                            <Text className="text-sm text-muted-foreground">
                              {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-sm font-semibold text-primary">
                          {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                        </Text>
                      </View>

                      <View className="h-2 overflow-hidden rounded-full bg-neutral">
                        <View
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${memberIds.length ? (voteCount / memberIds.length) * 100 : 0}%` }}
                        />
                      </View>

                      <View className="flex-row items-center justify-between gap-2">
                        <Text className="text-xs text-muted-foreground">
                          {selectedByCurrentUser ? 'You voted for this time' : `${voteCount} of ${memberIds.length} members`}
                        </Text>
                        {isConfirmed ? (
                          <Text className="text-xs font-semibold text-positive">Confirmed</Text>
                        ) : isCreator && plan.status === 'voting' ? (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => requestConfirmation(slot.id, slotLabel)}
                            className="rounded-lg bg-primary px-3 py-2 active:opacity-80">
                            <Text className="text-xs font-semibold text-primary-foreground">Confirm time</Text>
                          </Pressable>
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>
            ) : (
              <Card className="rounded-xl border border-border bg-card px-4 py-4 shadow-none">
                <Text className="text-sm text-muted-foreground">This proposal has no voting times yet.</Text>
              </Card>
            )}

            {plan.status === 'voting' && !isCreator ? (
              <Text className="text-center text-sm text-muted-foreground">
                The creator, {creatorName}, can confirm the final time.
              </Text>
            ) : null}
          </>
        ) : (
          <Text className="text-sm text-muted-foreground">This plan could not be found.</Text>
        )}
      </ScrollView>
    </View>
  );
}
