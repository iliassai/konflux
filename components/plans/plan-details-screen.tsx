import { PlanVoteModal } from '@/components/events/plan-vote-modal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { Text } from '@/components/ui/text';
import { useConfirmPlanMutation, usePlanQuery } from '@/lib/plan-queries';
import { useGroupsQuery } from '@/lib/group-queries';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, Clock3 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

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
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(
    new Date(value)
  );
}

function formatDuration(minutes: number) {
  const hours = minutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

export function PlanDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ planId?: string | string[] }>();
  const planId = getParam(params.planId) ?? '';
  const planQuery = usePlanQuery(planId);
  const groupsQuery = useGroupsQuery();
  const confirmMutation = useConfirmPlanMutation(planId);
  const [isVoteVisible, setIsVoteVisible] = useState(false);
  const plan = planQuery.data;
  const groupName = groupsQuery.data?.find((group) => group.id === plan?.groupId)?.name ?? 'Group';
  const confirmedSlot = plan?.slots.find((slot) => slot.id === plan.confirmedSlotId);
  const remainingCount = plan ? Math.max(0, plan.participantCount - plan.responseCount) : 0;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/plans');
  };

  const requestConfirmation = (slotId: string, slotLabel: string) => {
    if (!plan?.currentUserIsCreator || plan.status !== 'voting' || confirmMutation.isPending)
      return;
    Alert.alert('Confirm this time?', `${slotLabel} will be added to the group calendar.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm time',
        onPress: () => {
          void confirmMutation.mutateAsync(slotId).catch((error: unknown) => {
            Alert.alert(
              'Could not confirm',
              error instanceof Error ? error.message : 'Please try again.'
            );
          });
        },
      },
    ]);
  };

  return (
    <View className="bg-background flex-1">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-8 pt-10">
        <ScreenBackButton label="Plans" accessibilityLabel="Back to plans" onPress={goBack} />

        {planQuery.isLoading ? (
          <Card size="roomy">
            <Text variant="secondary">Loading plan…</Text>
          </Card>
        ) : planQuery.isError ? (
          <Card size="roomy" className="gap-2">
            <Text variant="emphasis">Could not load this plan</Text>
            <Text variant="bodySecondary">
              {planQuery.error instanceof Error
                ? planQuery.error.message
                : 'Check your connection and retry.'}
            </Text>
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onPress={() => void planQuery.refetch()}>
              <Text>Retry</Text>
            </Button>
          </Card>
        ) : plan ? (
          <>
            <View className="gap-1">
              <Text variant="screenTitle">{plan.title}</Text>
              <Text variant="secondary">
                {groupName} · {formatDuration(plan.durationMinutes)} ·{' '}
                {plan.status === 'confirmed'
                  ? 'Confirmed'
                  : plan.status === 'voting'
                    ? 'Voting'
                    : plan.status}
              </Text>
            </View>

            {plan.status === 'voting' ? (
              <Card size="default" className="gap-2">
                <View className="gap-0.5">
                  <Text variant="cardTitle">
                    {plan.responseCount} of {plan.participantCount} members responded
                  </Text>
                  <Text variant="secondary">{remainingCount} still to vote</Text>
                </View>
                {plan.currentUserIsParticipant ? (
                  <Button
                    variant="soft"
                    size="sm"
                    className="self-start"
                    onPress={() => setIsVoteVisible(true)}>
                    <Text>
                      {plan.currentUserHasResponded ? 'Edit your vote' : 'Submit your vote'}
                    </Text>
                  </Button>
                ) : (
                  <Text variant="caption">
                    You joined after this plan was proposed and cannot vote on it.
                  </Text>
                )}
              </Card>
            ) : null}

            {confirmMutation.isError ? (
              <Text variant="caption" className="text-destructive">
                {confirmMutation.error instanceof Error
                  ? confirmMutation.error.message
                  : 'Could not confirm this time.'}
              </Text>
            ) : null}

            {confirmedSlot ? (
              <Card variant="success" className="flex-row items-center gap-3">
                <Icon as={Check} className="text-positive size-5" />
                <View className="flex-1 gap-0.5">
                  <Text variant="cardTitle">Time confirmed</Text>
                  <Text variant="secondary">
                    {formatDate(confirmedSlot.startsAt)} · {formatTime(confirmedSlot.startsAt)}–
                    {formatTime(confirmedSlot.endsAt)}
                  </Text>
                </View>
              </Card>
            ) : null}

            {plan.slots.length ? (
              <View className="gap-3">
                <View className="gap-1">
                  <Text variant="emphasis">Vote results</Text>
                  <Text variant="secondary">
                    Vote totals are visible to the group; individual member choices remain private.
                  </Text>
                </View>
                {plan.slots.map((slot) => {
                  const isConfirmed = slot.id === plan.confirmedSlotId;
                  const selectedByCurrentUser = plan.currentUserAvailableSlotIds.includes(slot.id);
                  const slotLabel = `${formatDate(slot.startsAt)}, ${formatTime(slot.startsAt)}–${formatTime(slot.endsAt)}`;
                  return (
                    <Card
                      key={slot.id}
                      variant={isConfirmed ? 'success' : 'surface'}
                      size="default">
                      <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1 gap-1">
                          <Text variant="emphasis">{formatDate(slot.startsAt)}</Text>
                          <View className="flex-row items-center gap-1.5">
                            <Icon as={Clock3} className="text-muted-foreground size-4" />
                            <Text variant="secondary">
                              {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                            </Text>
                          </View>
                        </View>
                        <Text variant="emphasis" className="text-primary">
                          {slot.voteCount} {slot.voteCount === 1 ? 'vote' : 'votes'}
                        </Text>
                      </View>

                      <View className="bg-neutral h-2 overflow-hidden rounded-full">
                        <View
                          className="bg-primary h-full rounded-full"
                          style={{
                            width: `${plan.participantCount ? (slot.voteCount / plan.participantCount) * 100 : 0}%`,
                          }}
                        />
                      </View>

                      <View className="flex-row items-center justify-between gap-2">
                        <Text variant="caption">
                          {selectedByCurrentUser
                            ? 'You voted for this time'
                            : `${slot.voteCount} of ${plan.participantCount} members`}
                        </Text>
                        {isConfirmed ? (
                          <Text variant="captionEmphasis" className="text-positive">
                            Confirmed
                          </Text>
                        ) : plan.currentUserIsCreator && plan.status === 'voting' ? (
                          <Button
                            size="sm"
                            disabled={slot.voteCount === 0 || confirmMutation.isPending}
                            onPress={() => requestConfirmation(slot.id, slotLabel)}
                            className="rounded-lg px-3">
                            <Text variant="caption">Confirm time</Text>
                          </Button>
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>
            ) : (
              <Card size="comfortable">
                <Text variant="secondary">This proposal has no voting times yet.</Text>
              </Card>
            )}
          </>
        ) : (
          <Text variant="secondary">This plan could not be found.</Text>
        )}
      </ScrollView>
      <PlanVoteModal
        plan={isVoteVisible ? (plan ?? null) : null}
        groupName={groupName}
        visible={isVoteVisible}
        isLoading={isVoteVisible && planQuery.isLoading}
        loadError={
          isVoteVisible && planQuery.error instanceof Error ? planQuery.error.message : null
        }
        onRetry={() => void planQuery.refetch()}
        onClose={() => setIsVoteVisible(false)}
      />
    </View>
  );
}
