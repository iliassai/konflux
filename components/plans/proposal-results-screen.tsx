import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SelectionIndicator } from '@/components/ui/selection-indicator';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { Text } from '@/components/ui/text';
import { useGroupsQuery } from '@/lib/group-queries';
import { useCreatePlanMutation, usePlanCandidatesQuery } from '@/lib/plan-queries';
import type { CandidateSlot } from '@/lib/plans-api';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Clock3 } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

function getParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseDateKey(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function formatDay(value: string) {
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

function formatDuration(durationMinutes: number) {
  const hours = durationMinutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
}

function slotKey(slot: Pick<CandidateSlot, 'startsAt' | 'endsAt'>) {
  return `${slot.startsAt}|${slot.endsAt}`;
}

export function ProposalResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    title?: string | string[];
    groupId?: string | string[];
    durationMinutes?: string | string[];
    fromDate?: string | string[];
    toDate?: string | string[];
  }>();
  const title = getParam(params.title)?.trim() ?? '';
  const groupId = getParam(params.groupId) ?? '';
  const durationMinutes = Number(getParam(params.durationMinutes));
  const fromDateKey = getParam(params.fromDate);
  const toDateKey = getParam(params.toDate);
  const fromDate = parseDateKey(fromDateKey);
  const toDate = parseDateKey(toDateKey);
  const groupsQuery = useGroupsQuery();
  const group = groupsQuery.data?.find((item) => item.id === groupId);
  const validRequest = Boolean(
    title && group && fromDate && toDate && Number.isInteger(durationMinutes)
  );
  const candidateRequest =
    validRequest && fromDateKey && toDateKey
      ? { title, durationMinutes, fromDate: fromDateKey, toDate: toDateKey }
      : null;
  const candidatesQuery = usePlanCandidatesQuery(groupId, candidateRequest);
  const createPlanMutation = useCreatePlanMutation();
  const [selectedSlotKeys, setSelectedSlotKeys] = useState<string[]>([]);
  const submissionLock = useRef(false);
  const slots = candidatesQuery.data?.slots ?? [];
  const selectedSlots = slots.filter((slot) => selectedSlotKeys.includes(slotKey(slot)));

  const toggleSlot = (slot: CandidateSlot) => {
    const key = slotKey(slot);
    setSelectedSlotKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
    );
  };

  const submitProposal = async () => {
    if (!group || !candidateRequest || selectedSlots.length === 0 || submissionLock.current) return;
    submissionLock.current = true;
    try {
      const plan = await createPlanMutation.mutateAsync({
        groupId,
        request: {
          title,
          durationMinutes,
          searchFrom: candidateRequest.fromDate,
          searchUntil: candidateRequest.toDate,
          slots: selectedSlots.map(({ startsAt, endsAt }) => ({ startsAt, endsAt })),
        },
      });
      router.replace({ pathname: '/plans/[planId]', params: { planId: plan.id } });
    } catch (error) {
      Alert.alert(
        'Could not create proposal',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      submissionLock.current = false;
    }
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/plans/propose');
  };

  const dateRangeLabel =
    fromDate && toDate
      ? `${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(fromDate)} – ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(toDate)}`
      : '';

  return (
    <View className="bg-background flex-1">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-6 pt-10">
        <View className="gap-2">
          <ScreenBackButton
            label="Step 2 of 2"
            accessibilityLabel="Back to proposal details"
            onPress={goBack}
          />
          <Text variant="screenTitle">Choose free slots</Text>
        </View>

        <Card size="default" className="gap-1">
          <Text variant="emphasis">{title || 'Plan proposal'}</Text>
          <Text variant="secondary">
            {group?.name ?? 'Group'} · {formatDuration(durationMinutes)} · {dateRangeLabel}
          </Text>
        </Card>

        <View className="gap-1">
          <Text variant="emphasis">Available times</Text>
          <Text variant="bodySecondary">
            Choose the times to offer. Availability is calculated by the server without exposing
            private calendar details.
          </Text>
        </View>

        {candidatesQuery.isLoading ? (
          <Card size="roomy">
            <Text variant="secondary">Finding times for your group…</Text>
          </Card>
        ) : candidatesQuery.isError ? (
          <Card size="roomy" className="gap-2">
            <Text variant="emphasis">Could not find available times</Text>
            <Text variant="bodySecondary">
              {candidatesQuery.error instanceof Error
                ? candidatesQuery.error.message
                : 'Check your connection and retry.'}
            </Text>
            <Button variant="outline" size="sm" onPress={() => void candidatesQuery.refetch()}>
              <Text>Retry</Text>
            </Button>
          </Card>
        ) : slots.length ? (
          <View className="gap-3">
            {slots.map((slot) => {
              const selected = selectedSlotKeys.includes(slotKey(slot));
              const everyoneFree = slot.availableCount === slot.totalMembers;
              return (
                <Pressable
                  key={slotKey(slot)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleSlot(slot)}>
                  <Card
                    variant={selected ? 'selected' : 'surface'}
                    size="compact"
                    className="flex-row items-center gap-3">
                    <SelectionIndicator selected={selected} shape="checkbox" size="md" />
                    <View className="min-w-0 flex-1 gap-1">
                      <Text variant="emphasis">{formatDay(slot.startsAt)}</Text>
                      <View className="flex-row items-center gap-1.5">
                        <Icon as={Clock3} className="text-muted-foreground size-4" />
                        <Text variant="secondary">
                          {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                        </Text>
                      </View>
                    </View>
                    <View className="items-end gap-0.5">
                      <Text
                        variant="emphasis"
                        className={everyoneFree ? 'text-positive' : 'text-primary'}>
                        {slot.availableCount}/{slot.totalMembers} free
                      </Text>
                      {everyoneFree ? <Text variant="caption">Everyone</Text> : null}
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Card size="roomy" className="gap-2">
            <Text variant="emphasis">No free slots found</Text>
            <Text variant="bodySecondary">Try a wider date range or a shorter duration.</Text>
          </Card>
        )}
      </ScrollView>

      <View className="gap-2 px-5 pt-2 pb-4">
        <Text variant="caption" className="text-center">
          {selectedSlots.length
            ? `${selectedSlots.length} ${selectedSlots.length === 1 ? 'slot' : 'slots'} selected`
            : 'Select at least one slot'}
        </Text>
        <Button
          size="xl"
          className="w-full"
          disabled={!selectedSlots.length || createPlanMutation.isPending}
          onPress={() => void submitProposal()}>
          <Text variant="emphasis">
            {createPlanMutation.isPending ? 'Sending…' : 'Send for group vote'}
          </Text>
        </Button>
      </View>
    </View>
  );
}
