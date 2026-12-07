import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { ProposalChoiceChip } from '@/components/plans/proposal-choice-chip';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { useEventStore } from '@/lib/event-store';
import { useTodoStore, type TodoPrivacy } from '@/lib/todo-store';
import { THEME } from '@/lib/theme';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useUniwind } from 'uniwind';

type ItemKind = 'event' | 'todo';
type PickerMode = 'date' | 'time';

const todoPrivacyOptions: { value: TodoPrivacy; label: string }[] = [
  { value: 'private', label: 'Private' },
  { value: 'titleOnly', label: 'Title only' },
  { value: 'homies', label: 'Friends' },
  { value: 'dogs', label: 'Group' },
  { value: 'public', label: 'Public' },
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
  return <Text className="text-xs font-semibold tracking-wider text-muted-foreground">{children}</Text>;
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
  const { theme } = useUniwind();
  const addEvent = useEventStore((state) => state.addEvent);
  const addTodo = useTodoStore((state) => state.addTodo);
  const [kind, setKind] = useState<ItemKind | null>(null);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [itemDate, setItemDate] = useState(selectedDate);
  const [eventTime, setEventTime] = useState(() => initialTime(selectedDate));
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [privacy, setPrivacy] = useState<TodoPrivacy>('private');
  const [pickerMode, setPickerMode] = useState<PickerMode | null>(null);
  const [pickerDraft, setPickerDraft] = useState(new Date());
  const colors = THEME[theme === 'dark' ? 'nord-dark' : 'nord-light'];
  const pickerAccentColor = colors.primary;
  const pickerThemeVariant = theme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    if (!visible) return;
    setKind(null);
    setTitle('');
    setDetail('');
    setItemDate(selectedDate);
    setEventTime(initialTime(selectedDate));
    setDurationMinutes(60);
    setPrivacy('private');
    setPickerMode(null);
  }, [visible, selectedDate]);

  const openPicker = (mode: PickerMode) => {
    const draft = new Date(itemDate);
    if (mode === 'time') {
      const [hour, minute] = eventTime.split(':').map(Number);
      draft.setHours(hour, minute, 0, 0);
    }
    setPickerDraft(draft);
    setPickerMode(mode);
  };

  const applyPickerValue = (date: Date) => {
    if (pickerMode === 'date') setItemDate(date);
    if (pickerMode === 'time') setEventTime(formatTime(date));
    setPickerMode(null);
  };

  const save = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle || !kind) return;
    if (kind === 'todo') {
      addTodo(cleanTitle, privacy, toCalendarDateKey(itemDate));
    } else {
      addEvent({
        date: toCalendarDateKey(itemDate),
        title: cleanTitle,
        detail: detail.trim(),
        time: eventTime,
        durationMinutes,
      });
    }
    onClose();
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
      <View className={modalBackdropVariants({ alignment: 'bottom', strength: 'default' })}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close add item"
          onPress={close}
          className="flex-1"
        />
        <Pressable onPress={(event) => event.stopPropagation()} className={modalSurfaceVariants({ variant: 'formSheet' })}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {!kind ? (
              <View className="gap-4 px-5 pb-8 pt-5">
                <View className="gap-1">
                  <Text className="text-2xl font-bold">Add to calendar</Text>
                  <Text variant="secondary">For {formatDate(selectedDate)}</Text>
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
                    <Text variant="secondary">Add a task for this day.</Text>
                  </Card>
                </Pressable>
              </View>
            ) : (
              <>
                <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
                  <Button variant="link" size="sm" onPress={() => setKind(null)}>
                    <Text>Back</Text>
                  </Button>
                  <Text className="text-lg font-bold">New {kind === 'todo' ? 'to-do' : 'event'}</Text>
                  <Button variant="destructiveGhost" size="sm" onPress={close}>
                    <Text>Cancel</Text>
                  </Button>
                </View>

                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerClassName="gap-4 px-5 pb-4">
                  <View className="gap-2">
                    <SectionLabel>{kind === 'event' ? 'EVENT NAME' : 'TO-DO'}</SectionLabel>
                    <TextField
                      accessibilityLabel={kind === 'event' ? 'Event name' : 'To-do title'}
                      value={title}
                      onChangeText={setTitle}
                      placeholder={kind === 'event' ? 'What are you planning?' : 'What do you need to do?'}
                      maxLength={80}
                      returnKeyType="done"
                      size="md"
                    />
                  </View>

                  <View className="gap-2">
                    <SectionLabel>DATE</SectionLabel>
                    <Button
                      variant="field"
                      size="sm"
                      accessibilityRole="button"
                      accessibilityLabel={`Change date, ${formatDate(itemDate)}`}
                      onPress={() => openPicker('date')}
                      className="w-full justify-start px-4">
                      <Text>{formatDate(itemDate)}</Text>
                    </Button>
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

                <View className="px-5 pb-6 pt-2">
                  <Button size="xl" className="w-full" disabled={!title.trim()} onPress={save}>
                    <Text variant="emphasis">Add {kind === 'todo' ? 'to-do' : 'event'}</Text>
                  </Button>
                </View>
              </>
            )}
          </KeyboardAvoidingView>
        </Pressable>
      </View>

      {pickerMode && Platform.OS === 'android' ? (
        <DateTimePicker
          value={pickerDraft}
          mode={pickerMode}
          presentation="dialog"
          accentColor={pickerAccentColor}
          themeVariant={pickerThemeVariant}
          onValueChange={(_, date) => date ? applyPickerValue(date) : setPickerMode(null)}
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
                <Text variant="emphasis">{pickerMode === 'date' ? 'Choose date' : 'Choose time'}</Text>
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
