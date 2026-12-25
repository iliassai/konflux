import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SelectionIndicator } from '@/components/ui/selection-indicator';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { Text } from '@/components/ui/text';
import { useReplacePlanResponseMutation } from '@/lib/plan-queries';
import type { PlanDetail } from '@/lib/plans-api';
import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, View } from 'react-native';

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

export function PlanVoteModal({
  plan,
  groupName,
  visible,
  onClose,
  isLoading,
  loadError,
  onRetry,
}: {
  plan: PlanDetail | null;
  groupName: string;
  visible: boolean;
  onClose: () => void;
  isLoading: boolean;
  loadError: string | null;
  onRetry: () => void;
}) {
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const responseMutation = useReplacePlanResponseMutation(plan?.id ?? '');

  useEffect(() => {
    setSelectedSlotIds(plan?.currentUserAvailableSlotIds ?? []);
  }, [plan?.id, plan?.currentUserAvailableSlotIds, visible]);

  const toggleSlot = (slotId: string) => {
    setSelectedSlotIds((current) =>
      current.includes(slotId) ? current.filter((id) => id !== slotId) : [...current, slotId]
    );
  };

  const handleSubmit = async () => {
    if (
      !plan ||
      !plan.currentUserIsParticipant ||
      plan.status !== 'voting' ||
      responseMutation.isPending
    )
      return;
    try {
      await responseMutation.mutateAsync(selectedSlotIds);
      onClose();
    } catch (error) {
      Alert.alert(
        'Could not save your vote',
        error instanceof Error ? error.message : 'Please try again.'
      );
    }
  };

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close vote"
        onPress={onClose}
        className={modalBackdropVariants({ alignment: 'bottom', strength: 'default' })}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          className={modalSurfaceVariants({ variant: 'largeSheet' })}>
          <View className="mb-4 flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text variant="secondary">{groupName} · Vote</Text>
              <Text variant="dialogTitle">{plan?.title ?? 'Plan vote'}</Text>
              {plan ? (
                <Text variant="secondary">
                  Select every time that works for you. You can submit no times if none fit.
                </Text>
              ) : null}
            </View>
            <Button
              variant="ghost"
              size="icon"
              accessibilityLabel="Close vote"
              onPress={onClose}
              className="rounded-full">
              <Icon as={X} className="text-muted-foreground size-5" />
            </Button>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="gap-3 pb-4">
            {isLoading ? <Text variant="secondary">Loading vote options…</Text> : null}
            {loadError ? (
              <View className="gap-2">
                <Text variant="bodySecondary">Could not load this plan: {loadError}</Text>
                <Button variant="outline" size="sm" className="self-start" onPress={onRetry}>
                  <Text>Retry</Text>
                </Button>
              </View>
            ) : null}
            {plan?.slots.map((slot) => {
              const selected = selectedSlotIds.includes(slot.id);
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
                    <View className="flex-1 gap-1">
                      <Text variant="emphasis">{formatDate(slot.startsAt)}</Text>
                      <Text variant="secondary">
                        {formatTime(slot.startsAt)}–{formatTime(slot.endsAt)}
                      </Text>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </ScrollView>

          {plan ? (
            <View className="gap-2 pt-2">
              <Text variant="caption" className="text-center">
                {selectedSlotIds.length
                  ? `${selectedSlotIds.length} ${selectedSlotIds.length === 1 ? 'time' : 'times'} selected`
                  : 'No offered times work for me'}
              </Text>
              {responseMutation.isError ? (
                <Text variant="caption" className="text-destructive">
                  {responseMutation.error instanceof Error
                    ? responseMutation.error.message
                    : 'Could not save your vote.'}
                </Text>
              ) : null}
              <Button
                size="xl"
                className="w-full"
                disabled={responseMutation.isPending}
                onPress={() => void handleSubmit()}>
                <Text variant="emphasis">
                  {responseMutation.isPending
                    ? 'Saving…'
                    : selectedSlotIds.length
                      ? 'Submit vote'
                      : 'Submit no suitable time'}
                </Text>
              </Button>
            </View>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
