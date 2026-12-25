import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { useReplaceWeeklyAvailabilityMutation, useWeeklyAvailabilityQuery } from '@/lib/availability-queries';
import { useApiAuth } from '@/lib/api-auth-context';
import type { WeeklyBlock } from '@/lib/availability-api';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { useThemeColors } from '@/lib/theme';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import { useUniwind } from 'uniwind';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
type EditableBlock = Omit<WeeklyBlock, 'id'> & { localId: string };
type PickerTarget = { localId: string; field: 'startsAtMinute' | 'endsAtMinute' };

function minuteDate(minute: number) {
  const value = new Date();
  value.setHours(Math.floor(minute / 60), minute % 60, 0, 0);
  return value;
}

function formatMinute(minute: number) {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

export function WeeklyAvailabilityEditor() {
  const auth = useApiAuth();
  const { theme } = useUniwind();
  const colors = useThemeColors();
  const query = useWeeklyAvailabilityQuery();
  const replace = useReplaceWeeklyAvailabilityMutation();
  const [blocks, setBlocks] = useState<EditableBlock[] | null>(null);
  const [picker, setPicker] = useState<PickerTarget | null>(null);
  const [pickerDraft, setPickerDraft] = useState(() => minuteDate(9 * 60));
  const current = blocks ?? query.data?.blocks.map((block) => ({ ...block, localId: block.id })) ?? [];
  const timeZone = query.data?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';
  const orderedBlocks = [...current].sort((a, b) => a.weekday - b.weekday || a.startsAtMinute - b.startsAtMinute);
  const hasInvalidRange = orderedBlocks.some((block, index) =>
    block.endsAtMinute <= block.startsAtMinute ||
    (index > 0 && orderedBlocks[index - 1].weekday === block.weekday && orderedBlocks[index - 1].endsAtMinute > block.startsAtMinute)
  );

  const addBlock = (weekday: number) => {
    setBlocks((value) => [...(value ?? current), {
      weekday, startsAtMinute: 9 * 60, endsAtMinute: 17 * 60,
      localId: `${weekday}-${Date.now()}-${Math.random()}`,
    }]);
  };

  const removeBlock = (localId: string) => setBlocks(current.filter((block) => block.localId !== localId));
  const openPicker = (block: EditableBlock, field: PickerTarget['field']) => {
    setPickerDraft(minuteDate(block[field]));
    setPicker({ localId: block.localId, field });
  };
  const applyPicker = (date: Date) => {
    if (!picker) return;
    const minute = date.getHours() * 60 + date.getMinutes();
    setBlocks(current.map((block) => block.localId === picker.localId ? { ...block, [picker.field]: minute } : block));
    setPicker(null);
  };
  const save = async () => {
    try {
      const saved = await replace.mutateAsync({
        timeZone,
        blocks: current.map(({ weekday, startsAtMinute, endsAtMinute }) => ({ weekday, startsAtMinute, endsAtMinute })),
      });
      setBlocks(saved.blocks.map((block) => ({ ...block, localId: block.id })));
    } catch {
      // Keep the edited schedule on screen so it can be corrected or retried.
    }
  };

  if (query.data === undefined) {
    if (!clerkPublishableKey) return <Text variant="secondary">Add the Clerk publishable key to sync weekly availability.</Text>;
    if (auth?.isLoaded && !auth.userId) return <Text variant="secondary">Sign in to manage weekly availability.</Text>;
    if (!auth?.isLoaded) return <Text variant="secondary">Loading account…</Text>;
    if (query.isLoading) return <Text variant="secondary">Loading weekly availability…</Text>;
    return <View className="gap-2"><Text variant="secondary">{query.error instanceof Error ? query.error.message : 'Could not load availability.'}</Text><Button variant="outline" size="sm" onPress={() => void query.refetch()}><Text>Retry</Text></Button></View>;
  }

  return (
    <View className="gap-3">
      <Text variant="caption">Set recurring busy times in {timeZone}. These blocks are used when finding plan times.</Text>
      {query.error ? <Text variant="captionEmphasis">Could not refresh. Showing the current schedule.</Text> : null}
      {weekdays.map((label, index) => {
        const weekday = index + 1;
        const dayBlocks = current.filter((block) => block.weekday === weekday).sort((a, b) => a.startsAtMinute - b.startsAtMinute);
        return (
          <Card key={weekday} size="compact" className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text variant="emphasis">{label}</Text>
              <Button variant="ghost" size="icon" accessibilityLabel={`Add busy time on ${label}`} onPress={() => addBlock(weekday)}><Plus className="text-primary size-5" /></Button>
            </View>
            {dayBlocks.map((block) => (
              <CardContent key={block.localId} size="compact" className="flex-row items-center gap-2 px-0">
                <Button variant="field" size="sm" className="flex-1" onPress={() => openPicker(block, 'startsAtMinute')}><Text>{formatMinute(block.startsAtMinute)}</Text></Button>
                <Text variant="caption">to</Text>
                <Button variant="field" size="sm" className="flex-1" onPress={() => openPicker(block, 'endsAtMinute')}><Text>{formatMinute(block.endsAtMinute)}</Text></Button>
                <Button variant="destructiveGhost" size="icon" accessibilityLabel={`Remove busy time on ${label}`} onPress={() => removeBlock(block.localId)}><X className="text-destructive size-4" /></Button>
              </CardContent>
            ))}
            {dayBlocks.length === 0 ? <Text variant="caption">No recurring busy time</Text> : null}
          </Card>
        );
      })}
      {hasInvalidRange ? <Text variant="captionEmphasis">Busy times on the same day cannot overlap, and each end time must be after its start.</Text> : null}
      {replace.error ? <Text variant="captionEmphasis">{replace.error.message}</Text> : null}
      <Button size="lg" disabled={replace.isPending || hasInvalidRange} onPress={() => void save()}>
        <Text>{replace.isPending ? 'Saving availability…' : 'Save weekly availability'}</Text>
      </Button>
      {picker ? Platform.OS === 'android' ? (
        <DateTimePicker value={pickerDraft} mode="time" presentation="dialog" accentColor={colors.primary} themeVariant={theme === 'dark' ? 'dark' : 'light'} onValueChange={(_, date) => date ? applyPicker(date) : setPicker(null)} onDismiss={() => setPicker(null)} />
      ) : (
        <Modal transparent animationType="fade" visible onRequestClose={() => setPicker(null)}>
          <Pressable onPress={() => setPicker(null)} className="bg-scrim/50 flex-1 items-center justify-center px-5">
            <Pressable onPress={(event) => event.stopPropagation()} className="bg-card border-border w-full rounded-2xl border p-4">
              <View className="flex-row items-center justify-between pb-3"><Button variant="link" size="sm" onPress={() => setPicker(null)}><Text>Cancel</Text></Button><Text variant="emphasis">Choose time</Text><Button variant="link" size="sm" onPress={() => applyPicker(pickerDraft)}><Text>Done</Text></Button></View>
              <DateTimePicker value={pickerDraft} mode="time" display="spinner" accentColor={colors.primary} themeVariant={theme === 'dark' ? 'dark' : 'light'} locale="en_GB" onValueChange={(_, date) => date && setPickerDraft(date)} />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}
