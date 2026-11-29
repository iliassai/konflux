import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { CURRENT_USER_ID } from '@/lib/group-store';
import { usePlanStore, type Plan } from '@/lib/plan-store';
import { Check, X } from 'lucide-react-native';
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
        className="flex-1 justify-end bg-black/30">
        <Pressable onPress={(event) => event.stopPropagation()} className="max-h-[85%] rounded-t-3xl bg-background px-5 pb-8 pt-4">
          <View className="mb-4 flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-sm text-muted-foreground">{groupName} · Vote</Text>
              <Text className="text-2xl font-bold">{plan?.title ?? 'Plan vote'}</Text>
              <Text className="text-sm text-muted-foreground">Select every time that works for you.</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close vote"
              hitSlop={8}
              onPress={onClose}
              className="size-9 items-center justify-center rounded-full bg-card">
              <X size={18} color="#5D6982" />
            </Pressable>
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
                  <Card className={`flex-row items-center gap-3 rounded-xl border px-3 py-3 shadow-none ${selected ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}>
                    <View className={`size-6 items-center justify-center rounded-md border ${selected ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
                      {selected ? <Check size={15} color="#ECEFF4" strokeWidth={3} /> : null}
                    </View>
                    <View className="flex-1 gap-1">
                      <Text className="text-base font-semibold">{formatDate(slot.startsAt)}</Text>
                      <Text className="text-sm text-muted-foreground">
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
            <Button size="lg" className="h-14 w-full rounded-2xl" disabled={!selectedSlotIds.length} onPress={handleSubmit}>
              <Text className="text-base font-semibold">Submit vote</Text>
            </Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
