import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { ProposalChoiceChip } from '@/components/plans/proposal-choice-chip';
import { dateAtTime, toCalendarDateKey } from '@/lib/calendar-dates';
import { useCreateCalendarEventMutation } from '@/lib/calendar-queries';
import { useCreateTodoMutation } from '@/lib/todo-queries';
import { useApiAuth } from '@/lib/api-auth-context';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import type { TodoVisibility } from '@/lib/todos-api';
import { useThemeColors } from '@/lib/theme';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useUniwind } from 'uniwind';

type ItemKind = 'event' | 'todo';
type PickerMode = 'date' | 'time';

const todoPrivacyOptions: { value: TodoVisibility; label: string }[] = [
  { value: 'hidden', label: 'Private' },
  { value: 'titleOnly', label: 'Title only' },
  { value: 'public', label: 'Groups' },
];

const durations = [30, 60, 90, 120];

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatTime(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function initialTime(date: Date) {
  const now = new Date();
  if (toCalendarDateKey(date) !== toCalendarDateKey(now)) return '09:00';
  const minutes = Math.max(9 * 60, Math.ceil((now.getHours() * 60 + now.getMinutes()) / 30) * 30);
  const safeMinutes = minutes >= 22 * 60 ? 9 * 60 : minutes;
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, '0')}:${String(safeMinutes % 60).padStart(2, '0')}`;
}

function SectionLabel({ children }: { children: string }) {
  return <Text variant="sectionLabel">{children}</Text>;
}

export function CalendarItemComposer({
  visible,
  selectedDate,
  onClose,
}: {
  visible: boolean;
  selectedDate: Date;
  onClose: () => void;
}) {
  const auth = useApiAuth();
  const { theme } = useUniwind();
  const createTodoMutation = useCreateTodoMutation();
  const createEventMutation = useCreateCalendarEventMutation();
  const [kind, setKind] = useState<ItemKind | null>(null);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [eventDate, setEventDate] = useState(selectedDate);
  const [todoDueDate, setTodoDueDate] = useState<Date | null>(null);
  const [eventTime, setEventTime] = useState(() => initialTime(selectedDate));
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [privacy, setPrivacy] = useState<TodoVisibility>('hidden');
  const [pickerMode, setPickerMode] = useState<PickerMode | null>(null);
  const [pickerDraft, setPickerDraft] = useState(new Date());
  const colors = useThemeColors();
  const pickerAccentColor = colors.primary;
  const pickerThemeVariant = theme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    if (!visible) return;
    setKind(null);
    setTitle('');
    setDetail('');
    setEventDate(selectedDate);
    setTodoDueDate(null);
    setEventTime(initialTime(selectedDate));
    setDurationMinutes(60);
    setPrivacy('hidden');
    setPickerMode(null);
    createEventMutation.reset();
    createTodoMutation.reset();
  }, [visible, selectedDate]);

  const openPicker = (mode: PickerMode) => {
    const baseDate = mode === 'date' && kind === 'todo' ? (todoDueDate ?? new Date()) : eventDate;
    const draft = new Date(baseDate);
    if (mode === 'time') {
      const [hour, minute] = eventTime.split(':').map(Number);
      draft.setHours(hour, minute, 0, 0);
    }
    setPickerDraft(draft);
    setPickerMode(mode);
  };

  const applyPickerValue = (date: Date) => {
    if (pickerMode === 'date') {
      if (kind === 'todo') setTodoDueDate(date);
      else setEventDate(date);
    }
    if (pickerMode === 'time') setEventTime(formatTime(date));
    setPickerMode(null);
  };

  const save = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle || !kind) return;
    if (kind === 'todo') {
      try {
        await createTodoMutation.mutateAsync({
          title: cleanTitle,
          visibility: privacy,
          dueDate: todoDueDate ? toCalendarDateKey(todoDueDate) : null,
        });
        onClose();
      } catch (error) {
        Alert.alert(
          'Could not add to-do',
          error instanceof Error ? error.message : 'Please try again.'
        );
      }
    } else {
      const startsAt = dateAtTime(eventDate, eventTime);
      const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
      try {
        await createEventMutation.mutateAsync({
          startsAt: startsAt.toISOString(),
          endsAt: endsAt.toISOString(),
          title: cleanTitle,
          details: detail.trim() || null,
          blocksAvailability: true,
        });
        onClose();
      } catch (error) {
        Alert.alert(
          'Could not add event',
          error instanceof Error ? error.message : 'Please try again.'
        );
      }
    }
  };

  const close = () => {
    setPickerMode(null);
    onClose();
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      statusBarTranslucent
      onRequestClose={close}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className={modalBackdropVariants({ alignment: 'center', strength: 'default' })}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close add item"
            onPress={close}
            className="absolute inset-0"
          />
          <Pressable
            onPress={(event) => event.stopPropagation()}
            className={modalSurfaceVariants({ variant: 'formDialog' })}>
            {!clerkPublishableKey ? (
              <View className="gap-2 px-5 pt-5 pb-8">
                <Text variant="dialogTitle">Sign-in is not configured</Text>
                <Text variant="secondary">
                  Add the Clerk publishable key to create calendar items.
                </Text>
                <Button variant="outline" onPress={close}>
                  <Text>Close</Text>
                </Button>
              </View>
            ) : !auth?.isLoaded ? (
              <View className="gap-3 px-5 pt-5 pb-8">
                <Text variant="secondary">Loading account…</Text>
                <Button variant="outline" onPress={close}>
                  <Text>Close</Text>
                </Button>
              </View>
            ) : !auth.userId ? (
              <View className="gap-2 px-5 pt-5 pb-8">
                <Text variant="dialogTitle">Sign in to continue</Text>
                <Text variant="secondary">
                  Sign in from the You tab before adding calendar items.
                </Text>
                <Button variant="outline" onPress={close}>
                  <Text>Close</Text>
                </Button>
              </View>
            ) : !kind ? (
              <View className="gap-4 px-5 pt-5 pb-8">
                <View className="gap-1">
                  <Text variant="dialogTitle">Add event or to-do</Text>
                  <Text variant="secondary">
                    Events use {formatDate(selectedDate)}. To-dos go to your list.
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setKind('event')}
                  className="active:opacity-80">
                  <Card size="comfortable" className="gap-1">
                    <Text variant="emphasis">Event</Text>
                    <Text variant="secondary">Add a scheduled activity with a start time.</Text>
                  </Card>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setKind('todo')}
                  className="active:opacity-80">
                  <Card size="comfortable" className="gap-1">
                    <Text variant="emphasis">To-do</Text>
                    <Text variant="secondary">
                      Add a task to your list, with an optional due date.
                    </Text>
                  </Card>
                </Pressable>
              </View>
            ) : (
              <>
                <View className="flex-row items-center justify-between px-5 pt-5 pb-3">
                  <Button variant="link" size="sm" onPress={() => setKind(null)}>
                    <Text>Back</Text>
                  </Button>
                  <Text variant="cardTitleLarge">New {kind === 'todo' ? 'to-do' : 'event'}</Text>
                  <Button variant="destructiveGhost" size="sm" onPress={close}>
                    <Text>Cancel</Text>
                  </Button>
                </View>

                <ScrollView
                  style={{ flexShrink: 1 }}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerClassName="gap-4 px-5 pb-4">
                  <View className="gap-2">
                    <SectionLabel>{kind === 'event' ? 'EVENT NAME' : 'TO-DO'}</SectionLabel>
                    <TextField
                      accessibilityLabel={kind === 'event' ? 'Event name' : 'To-do title'}
                      value={title}
                      onChangeText={setTitle}
                      placeholder={
                        kind === 'event' ? 'What are you planning?' : 'What do you need to do?'
                      }
                      maxLength={80}
                      returnKeyType="done"
                      size="md"
                    />
                  </View>

                  <View className="gap-2">
                    <SectionLabel>{kind === 'event' ? 'DATE' : 'DUE DATE · OPTIONAL'}</SectionLabel>
                    <View className="flex-row items-center gap-2">
                      <Button
                        variant="field"
                        size="sm"
                        accessibilityRole="button"
                        accessibilityLabel={
                          kind === 'event'
                            ? `Change event date, ${formatDate(eventDate)}`
                            : todoDueDate
                              ? `Change due date, ${formatDate(todoDueDate)}`
                              : 'Set optional due date'
                        }
                        onPress={() => openPicker('date')}
                        className="flex-1 justify-start px-4">
                        <Text>
                          {kind === 'event'
                            ? formatDate(eventDate)
                            : todoDueDate
                              ? formatDate(todoDueDate)
                              : 'No due date'}
                        </Text>
                      </Button>
                      {kind === 'todo' && todoDueDate ? (
                        <Button variant="ghost" size="sm" onPress={() => setTodoDueDate(null)}>
                          <Text>Clear</Text>
                        </Button>
                      ) : null}
                    </View>
                  </View>

                  {kind === 'event' ? (
                    <>
                      <View className="flex-row gap-3">
                        <View className="flex-1 gap-2">
                          <SectionLabel>START TIME</SectionLabel>
                          <Button
                            variant="field"
                            size="sm"
                            accessibilityRole="button"
                            accessibilityLabel={`Change start time, ${eventTime}`}
                            onPress={() => openPicker('time')}
                            className="w-full justify-start px-4">
                            <Text>{eventTime}</Text>
                          </Button>
                        </View>
                        <View className="flex-[1.5] gap-2">
                          <SectionLabel>DURATION</SectionLabel>
                          <View className="flex-row flex-wrap gap-1.5">
                            {durations.map((minutes) => (
                              <ProposalChoiceChip
                                key={minutes}
                                label={minutes < 60 ? `${minutes}m` : `${minutes / 60}h`}
                                selected={durationMinutes === minutes}
                                onPress={() => setDurationMinutes(minutes)}
                              />
                            ))}
                          </View>
                        </View>
                      </View>
                      <View className="gap-2">
                        <SectionLabel>LOCATION OR NOTE · OPTIONAL</SectionLabel>
                        <TextField
                          accessibilityLabel="Event location or note"
                          value={detail}
                          onChangeText={setDetail}
                          placeholder="Add a location or note"
                          maxLength={100}
                          returnKeyType="done"
                          size="sm"
                        />
                      </View>
                    </>
                  ) : (
                    <View className="gap-2">
                      <SectionLabel>WHO CAN SEE THIS TO-DO</SectionLabel>
                      <View className="flex-row flex-wrap gap-2">
                        {todoPrivacyOptions.map((option) => (
                          <ProposalChoiceChip
                            key={option.value}
                            label={option.label}
                            selected={privacy === option.value}
                            onPress={() => setPrivacy(option.value)}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                </ScrollView>

                <View className="px-5 pt-2 pb-6">
                  <Button
                    size="xl"
                    className="w-full"
                    disabled={
                      !title.trim() ||
                      (kind === 'event'
                        ? createEventMutation.isPending
                        : createTodoMutation.isPending)
                    }
                    onPress={() => void save()}>
                    <Text variant="emphasis">
                      {createEventMutation.isPending || createTodoMutation.isPending
                        ? `Saving ${kind === 'todo' ? 'to-do' : 'event'}…`
                        : `Add ${kind === 'todo' ? 'to-do' : 'event'}`}
                    </Text>
                  </Button>
                </View>
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {pickerMode && Platform.OS === 'android' ? (
        <DateTimePicker
          value={pickerDraft}
          mode={pickerMode}
          presentation="dialog"
          accentColor={pickerAccentColor}
          themeVariant={pickerThemeVariant}
          onValueChange={(_, date) => (date ? applyPickerValue(date) : setPickerMode(null))}
          onDismiss={() => setPickerMode(null)}
        />
      ) : null}

      {pickerMode && Platform.OS === 'ios' ? (
        <Modal
          transparent
          animationType="fade"
          visible
          statusBarTranslucent
          onRequestClose={() => setPickerMode(null)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close date and time picker"
            onPress={() => setPickerMode(null)}
            className={modalBackdropVariants({ alignment: 'center', strength: 'default' })}>
            <Pressable
              onPress={(event) => event.stopPropagation()}
              className={modalSurfaceVariants({ variant: 'dialog' })}>
              <View className="flex-row items-center justify-between px-5 pb-2">
                <Button variant="destructiveGhost" size="sm" onPress={() => setPickerMode(null)}>
                  <Text>Cancel</Text>
                </Button>
                <Text variant="emphasis">
                  {pickerMode === 'date' ? 'Choose date' : 'Choose time'}
                </Text>
                <Button variant="link" size="sm" onPress={() => applyPickerValue(pickerDraft)}>
                  <Text>Done</Text>
                </Button>
              </View>
              <DateTimePicker
                value={pickerDraft}
                mode={pickerMode}
                display="spinner"
                accentColor={pickerAccentColor}
                themeVariant={pickerThemeVariant}
                locale="en_GB"
                onValueChange={(_, date) => date && setPickerDraft(date)}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </Modal>
  );
}
