import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SelectionIndicator } from '@/components/ui/selection-indicator';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { Text } from '@/components/ui/text';
import { useAvailabilityStore } from '@/lib/availability-store';
import { useEventStore } from '@/lib/event-store';
import { getGroupMemberIds, useGroupStore } from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import { findAvailablePlanSlots } from '@/lib/plan-availability';
import { usePlanStore } from '@/lib/plan-store';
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
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function formatDuration(durationMinutes: number) {
  const hours = durationMinutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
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
  const fromDate = parseDateKey(getParam(params.fromDate));
  const toDate = parseDateKey(getParam(params.toDate));
  const groups = useGroupStore((state) => state.groups);
  const memberships = useGroupStore((state) => state.memberships);
  const group = groups.find((item) => item.id === groupId);
  const memberIds = group ? getGroupMemberIds(memberships, groupId) : [];
  const weeklyBusyBlocks = useAvailabilityStore((state) => state.weeklyBusyBlocks);
  const events = useEventStore((state) => state.events);
  const plans = usePlanStore((state) => state.plans);
  const createProposal = usePlanStore((state) => state.createProposal);
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const submissionLock = useRef(false);

  const slots = group && fromDate && toDate && Number.isFinite(durationMinutes)
    ? findAvailablePlanSlots({
        groupId,
        memberIds,
        fromDate,
        toDate,
        durationMinutes,
        weeklyBusyBlocks,
        events,
        plans,
      })
    : [];
  const selectedSlots = slots.filter((slot) => selectedSlotIds.includes(slot.id));

  const toggleSlot = (slotId: string) => {
    setSelectedSlotIds((current) => current.includes(slotId)
      ? current.filter((id) => id !== slotId)
      : [...current, slotId]);
  };

  const submitProposal = () => {
    if (!group || !title || selectedSlots.length === 0 || submissionLock.current) return;
    submissionLock.current = true;
    const plan = createProposal({
      groupId,
      title,
      durationMinutes,
      slots: selectedSlots.map(({ availableMemberIds: _availableMemberIds, totalMembers: _totalMembers, ...slot }) => slot),
    });
    if (!plan) {
      submissionLock.current = false;
      Alert.alert('Could not create proposal', 'Check the title, group membership, and selected times, then try again.');
      return;
    }
    router.replace('/plans');
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/plans/propose');
  };

  const dateRangeLabel = fromDate && toDate
    ? `${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(fromDate)} – ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(toDate)}`
    : '';

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-6 pt-10">
        <View className="gap-2">
          <ScreenBackButton label="Step 2 of 2" accessibilityLabel="Back to proposal details" onPress={goBack} />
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
            Select the options to send for a group vote. Availability uses busy times and confirmed plans; private event details stay hidden.
          </Text>
        </View>

        {slots.length ? (
          <View className="gap-3">
            {slots.map((slot) => {
              const selected = selectedSlotIds.includes(slot.id);
              const everyoneFree = slot.availableMemberIds.length === slot.totalMembers;
              return (
                <Pressable
                  key={slot.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  onPress={() => toggleSlot(slot.id)}>
                  <Card
                    variant={selected ? 'selected' : 'surface'}
                    size="compact"
                    className="flex-row items-center gap-3">
                    <SelectionIndicator selected={selected} shape="checkbox" size="md" />
                    <View className="min-w-0 flex-1 gap-1">
                      <Text variant="emphasis">{formatDay(slot.startsAt)}</Text>
                      <View className="flex-row items-center gap-1.5">
                        <Icon as={Clock3} className="size-4 text-muted-foreground" />
                        <Text variant="secondary">
                          {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                        </Text>
                      </View>
                    </View>
                    <View className="items-end gap-0.5">
                      <Text variant="emphasis" className={everyoneFree ? 'text-positive' : 'text-primary'}>
                        {slot.availableMemberIds.length}/{slot.totalMembers} free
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
            <Text variant="bodySecondary">
              Try a wider date range or a shorter duration to find times that work for the group.
            </Text>
          </Card>
        )}
      </ScrollView>

      <View className="gap-2 px-5 pb-4 pt-2">
        <Text variant="caption" className="text-center">
          {selectedSlotIds.length ? `${selectedSlotIds.length} ${selectedSlotIds.length === 1 ? 'slot' : 'slots'} selected` : 'Select at least one slot'}
        </Text>
        <Button
          size="xl"
          className="w-full"
          disabled={!selectedSlotIds.length || !group}
          onPress={submitProposal}>
          <Text variant="emphasis">Send for group vote</Text>
        </Button>
      </View>
    </View>
  );
}
