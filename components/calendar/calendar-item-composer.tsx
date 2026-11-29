import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { ProposalChoiceChip } from '@/components/plans/proposal-choice-chip';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { useEventStore } from '@/lib/event-store';
import { useTodoStore, type TodoPrivacy } from '@/lib/todo-store';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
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
  const pickerAccentColor = theme === 'dark' ? '#88C0D0' : '#49688E';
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
      <View className="flex-1 justify-end bg-black/30">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close add item"
          onPress={close}
          className="flex-1"
        />
        <Pressable onPress={(event) => event.stopPropagation()} className="max-h-[92%] rounded-t-3xl bg-background">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {!kind ? (
              <View className="gap-4 px-5 pb-8 pt-5">
                <View className="gap-1">
                  <Text className="text-2xl font-bold">Add to calendar</Text>
                  <Text className="text-sm text-muted-foreground">For {formatDate(selectedDate)}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setKind('event')}
                  className="gap-1 rounded-2xl border border-border bg-card px-4 py-4 active:bg-accent">
                  <Text className="text-base font-semibold">Event</Text>
                  <Text className="text-sm text-muted-foreground">Add a scheduled activity with a start time.</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setKind('todo')}
                  className="gap-1 rounded-2xl border border-border bg-card px-4 py-4 active:bg-accent">
                  <Text className="text-base font-semibold">To-do</Text>
                  <Text className="text-sm text-muted-foreground">Add a task for this day.</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
                  <Pressable accessibilityRole="button" onPress={() => setKind(null)} hitSlop={8}>
                    <Text className="text-sm font-semibold text-primary">Back</Text>
                  </Pressable>
                  <Text className="text-lg font-bold">New {kind === 'todo' ? 'to-do' : 'event'}</Text>
                  <Pressable accessibilityRole="button" onPress={close} hitSlop={8}>
                    <Text className="text-sm font-semibold text-destructive">Cancel</Text>
                  </Pressable>
                </View>

                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerClassName="gap-4 px-5 pb-4">
                  <View className="gap-2">
                    <SectionLabel>{kind === 'event' ? 'EVENT NAME' : 'TO-DO'}</SectionLabel>
                    <TextInput
                      accessibilityLabel={kind === 'event' ? 'Event name' : 'To-do title'}
                      value={title}
                      onChangeText={setTitle}
                      placeholder={kind === 'event' ? 'What are you planning?' : 'What do you need to do?'}
                      placeholderTextColor={theme === 'dark' ? '#A6AFC0' : '#5D6982'}
                      maxLength={80}
                      returnKeyType="done"
                      className="h-14 rounded-2xl border border-border bg-card px-4 text-base font-medium text-foreground"
                    />
                  </View>

                  <View className="gap-2">
                    <SectionLabel>DATE</SectionLabel>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Change date, ${formatDate(itemDate)}`}
                      onPress={() => openPicker('date')}
                      className="h-12 justify-center rounded-xl border border-border bg-card px-4 active:opacity-80">
                      <Text className="font-medium">{formatDate(itemDate)}</Text>
                    </Pressable>
                  </View>

                  {kind === 'event' ? (
                    <>
                      <View className="flex-row gap-3">
                        <View className="flex-1 gap-2">
                          <SectionLabel>START TIME</SectionLabel>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Change start time, ${eventTime}`}
                            onPress={() => openPicker('time')}
                            className="h-12 justify-center rounded-xl border border-border bg-card px-4 active:opacity-80">
                            <Text className="font-medium">{eventTime}</Text>
                          </Pressable>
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
                        <TextInput
                          accessibilityLabel="Event location or note"
                          value={detail}
                          onChangeText={setDetail}
                          placeholder="Add a location or note"
                          placeholderTextColor={theme === 'dark' ? '#A6AFC0' : '#5D6982'}
                          maxLength={100}
                          returnKeyType="done"
                          className="h-12 rounded-xl border border-border bg-card px-4 text-base text-foreground"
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
                  <Button size="lg" className="h-14 w-full rounded-2xl" disabled={!title.trim()} onPress={save}>
                    <Text className="text-base font-semibold">Add {kind === 'todo' ? 'to-do' : 'event'}</Text>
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
            className="flex-1 items-center justify-center bg-black/30 px-5">
            <Pressable
              onPress={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-background px-3 pb-5 pt-4">
              <View className="flex-row items-center justify-between px-5 pb-2">
                <Pressable accessibilityRole="button" onPress={() => setPickerMode(null)}>
                  <Text className="text-base font-medium text-destructive">Cancel</Text>
                </Pressable>
                <Text className="text-base font-semibold">{pickerMode === 'date' ? 'Choose date' : 'Choose time'}</Text>
                <Pressable accessibilityRole="button" onPress={() => applyPickerValue(pickerDraft)}>
                  <Text className="text-base font-semibold text-primary">Done</Text>
                </Pressable>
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
