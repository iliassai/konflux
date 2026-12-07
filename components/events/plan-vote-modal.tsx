import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { SelectionIndicator } from '@/components/ui/selection-indicator';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { Text } from '@/components/ui/text';
import { CURRENT_USER_ID } from '@/lib/group-store';
import { usePlanStore, type Plan } from '@/lib/plan-store';
import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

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

export function PlanVoteModal({
  plan,
  groupName,
  visible,
  onClose,
}: {
  plan: Plan | null;
  groupName: string;
  visible: boolean;
  onClose: () => void;
}) {
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const submitVote = usePlanStore((state) => state.submitVote);
  const existingResponse = usePlanStore((state) =>
    plan ? state.responses.find((response) => response.planId === plan.id && response.memberId === CURRENT_USER_ID) : undefined
  );

  useEffect(() => {
    setSelectedSlotIds(existingResponse?.availableSlotIds ?? []);
  }, [existingResponse, plan?.id, visible]);

  const toggleSlot = (slotId: string) => {
    setSelectedSlotIds((current) => current.includes(slotId)
      ? current.filter((id) => id !== slotId)
      : [...current, slotId]);
  };

  const handleSubmit = () => {
    if (!plan || selectedSlotIds.length === 0) return;
    submitVote(plan.id, CURRENT_USER_ID, selectedSlotIds);
    onClose();
  };

  return (
    <Modal transparent animationType="fade" visible={visible && plan !== null} onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close vote"
        onPress={onClose}
        className={modalBackdropVariants({ alignment: 'bottom', strength: 'default' })}>
        <Pressable onPress={(event) => event.stopPropagation()} className={modalSurfaceVariants({ variant: 'largeSheet' })}>
          <View className="mb-4 flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text variant="secondary">{groupName} · Vote</Text>
              <Text className="text-2xl font-bold">{plan?.title ?? 'Plan vote'}</Text>
              <Text variant="secondary">Select every time that works for you.</Text>
            </View>
            <Button
              variant="ghost"
              size="icon"
              accessibilityLabel="Close vote"
              onPress={onClose}
              className="rounded-full">
              <Icon as={X} className="size-5 text-muted-foreground" />
            </Button>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="gap-3 pb-4">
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

          <View className="gap-2 pt-2">
            <Text className="text-center text-xs text-muted-foreground">
              {selectedSlotIds.length ? `${selectedSlotIds.length} ${selectedSlotIds.length === 1 ? 'time' : 'times'} selected` : 'Select at least one time'}
            </Text>
            <Button size="xl" className="w-full" disabled={!selectedSlotIds.length} onPress={handleSubmit}>
              <Text variant="emphasis">Submit vote</Text>
            </Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
