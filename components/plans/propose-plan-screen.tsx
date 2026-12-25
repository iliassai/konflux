import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { ScreenBackButton } from '@/components/ui/screen-back-button';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { useGroupsQuery } from '@/lib/group-queries';
import { useApiAuth } from '@/lib/api-auth-context';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { useThemeColors } from '@/lib/theme';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, View } from 'react-native';
import { useUniwind } from 'uniwind';
import { ProposalChoiceChip } from './proposal-choice-chip';
import { ProposalDateField } from './proposal-date-field';

type DurationChoice = '1 h' | '2 h' | '3 h' | 'Custom';
type DateField = 'from' | 'to';

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dateDifferenceInDays(from: Date, to: Date) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
  return Math.round((end - start) / 86_400_000);
}

function SectionLabel({ children }: { children: string }) {
  return <Text variant="sectionLabel">{children}</Text>;
}

export function ProposePlanScreen() {
  const { theme } = useUniwind();
  const auth = useApiAuth();
  const groupsQuery = useGroupsQuery();
  const groups = groupsQuery.data ?? [];
  const [title, setTitle] = useState('');
  const [groupId, setGroupId] = useState('');
  const [duration, setDuration] = useState<DurationChoice>('2 h');
  const [customHours, setCustomHours] = useState('');
  const [fromDate, setFromDate] = useState(() => new Date());
  const [toDate, setToDate] = useState(() => addDays(new Date(), 7));
  const [activeDateField, setActiveDateField] = useState<DateField | null>(null);
  const [draftDate, setDraftDate] = useState(new Date());
  useEffect(() => {
    if (!groupId && groups.length > 0) setGroupId(groups[0].id);
  }, [groupId, groups]);
  const customDurationIsValid =
    duration !== 'Custom' ||
    (Number.isFinite(Number(customHours)) &&
      Number(customHours) >= 0.5 &&
      Number(customHours) <= 12);
  const dateRangeIsValid =
    fromDate.getTime() <= toDate.getTime() && dateDifferenceInDays(fromDate, toDate) <= 30;
  const isFormValid = Boolean(
    title.trim() &&
    groups.some((group) => group.id === groupId) &&
    duration &&
    customDurationIsValid &&
    dateRangeIsValid
  );

  const colors = useThemeColors();
  const pickerAccentColor = colors.primary;
  const pickerThemeVariant = theme === 'dark' ? 'dark' : 'light';

  const openDatePicker = (field: DateField) => {
    setDraftDate(field === 'from' ? fromDate : toDate);
    setActiveDateField(field);
  };

  const saveDate = (date: Date) => {
    if (activeDateField === 'from') setFromDate(date);
    if (activeDateField === 'to') setToDate(date);
    setActiveDateField(null);
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/plans');
  };

  const findFreeSlots = () => {
    if (!isFormValid) return;
    const durationMinutes =
      duration === 'Custom'
        ? Math.round(Number(customHours) * 60)
        : Number.parseInt(duration, 10) * 60;
    router.push({
      pathname: '/plans/proposal-results',
      params: {
        title: title.trim(),
        groupId,
        durationMinutes: String(durationMinutes),
        fromDate: toCalendarDateKey(fromDate),
        toDate: toCalendarDateKey(toDate),
      },
    });
  };

  return (
    <View className="bg-background flex-1">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-6 pt-10"
        keyboardShouldPersistTaps="handled">
        <View className="gap-2">
          <View className="flex-row items-center">
            <ScreenBackButton
              label="Step 1 of 2"
              accessibilityLabel="Back to Plans"
              onPress={goBack}
            />
          </View>
          <Text variant="screenTitle">Propose</Text>
        </View>

        <View className="gap-2">
          <SectionLabel>ACTIVITY</SectionLabel>
          <TextField
            accessibilityLabel="Activity name"
            value={title}
            onChangeText={setTitle}
            placeholder="What are you planning?"
            returnKeyType="done"
            size="md"
          />
        </View>

        <View className="gap-2">
          <SectionLabel>GROUP</SectionLabel>
          {!clerkPublishableKey ? (
            <Text variant="bodySecondary">
              Add the Clerk publishable key to connect your groups.
            </Text>
          ) : !auth?.isLoaded ? (
            <Text variant="secondary">Loading account…</Text>
          ) : !auth.userId ? (
            <Text variant="bodySecondary">Sign in from the You tab before proposing a plan.</Text>
          ) : groupsQuery.isLoading ? (
            <Text variant="secondary">Loading your groups…</Text>
          ) : null}
          {auth?.userId && groupsQuery.isError ? (
            <View className="gap-2">
              <Text variant="bodySecondary">Could not load your groups.</Text>
              <Button variant="outline" size="sm" onPress={() => void groupsQuery.refetch()}>
                <Text>Retry</Text>
              </Button>
            </View>
          ) : auth?.userId && groups.length ? (
            <View className="flex-row flex-wrap gap-2">
              {groups.map((group) => (
                <ProposalChoiceChip
                  key={group.id}
                  label={group.name}
                  selected={groupId === group.id}
                  onPress={() => setGroupId(group.id)}
                />
              ))}
            </View>
          ) : auth?.userId && !groupsQuery.isLoading && !groupsQuery.isError ? (
            <Text variant="bodySecondary">Join or create a group before proposing a plan.</Text>
          ) : null}
        </View>

        <View className="gap-2">
          <SectionLabel>DURATION</SectionLabel>
          <View className="flex-row flex-wrap gap-2">
            {(['1 h', '2 h', '3 h', 'Custom'] as const).map((choice) => (
              <ProposalChoiceChip
                key={choice}
                label={choice}
                selected={duration === choice}
                onPress={() => setDuration(choice)}
              />
            ))}
          </View>
          {duration === 'Custom' ? (
            <View className="gap-1">
              <TextField
                accessibilityLabel="Custom duration in hours"
                value={customHours}
                onChangeText={setCustomHours}
                placeholder="Hours (0.5–12)"
                keyboardType="decimal-pad"
                size="sm"
                state={!customDurationIsValid ? 'invalid' : 'default'}
              />
              {!customDurationIsValid && customHours ? (
                <Text variant="caption" className="text-destructive">
                  Enter a duration between 0.5 and 12 hours.
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        <View className="flex-row gap-3">
          <ProposalDateField label="FROM" value={fromDate} onPress={() => openDatePicker('from')} />
          <ProposalDateField label="TO" value={toDate} onPress={() => openDatePicker('to')} />
        </View>

        <Text variant="bodySecondary">
          Search up to 30 days ahead. Busy blocks and confirmed plans are checked; nobody&apos;s
          event details are shown.
        </Text>
      </ScrollView>

      <View className="px-5 pt-2 pb-4">
        <Button size="xl" className="w-full" disabled={!isFormValid} onPress={findFreeSlots}>
          <Text variant="emphasis">Find free slots</Text>
        </Button>
      </View>

      {activeDateField && Platform.OS === 'android' ? (
        <DateTimePicker
          key={activeDateField}
          value={activeDateField === 'from' ? fromDate : toDate}
          mode="date"
          presentation="dialog"
          minimumDate={activeDateField === 'to' ? fromDate : new Date()}
          maximumDate={activeDateField === 'from' ? toDate : addDays(fromDate, 30)}
          accentColor={pickerAccentColor}
          themeVariant={pickerThemeVariant}
          onValueChange={(_, selectedDate) => saveDate(selectedDate)}
          onDismiss={() => setActiveDateField(null)}
        />
      ) : null}

      {activeDateField && Platform.OS === 'ios' ? (
        <Modal
          transparent
          animationType="slide"
          visible
          onRequestClose={() => setActiveDateField(null)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
            onPress={() => setActiveDateField(null)}
            className={modalBackdropVariants({ alignment: 'center', strength: 'default' })}>
            <Pressable
              onPress={(event) => event.stopPropagation()}
              className={modalSurfaceVariants({ variant: 'dialog' })}>
              <View className="flex-row items-center justify-between px-5 pb-2">
                <Button
                  variant="destructiveGhost"
                  size="sm"
                  onPress={() => setActiveDateField(null)}>
                  <Text>Cancel</Text>
                </Button>
                <Text variant="emphasis">
                  {activeDateField === 'from' ? 'Start date' : 'End date'}
                </Text>
                <Button variant="link" size="sm" onPress={() => saveDate(draftDate)}>
                  <Text>Done</Text>
                </Button>
              </View>
              <DateTimePicker
                value={draftDate}
                mode="date"
                display="spinner"
                minimumDate={activeDateField === 'to' ? fromDate : new Date()}
                maximumDate={activeDateField === 'from' ? toDate : addDays(fromDate, 30)}
                accentColor={pickerAccentColor}
                themeVariant={pickerThemeVariant}
                locale="en_GB"
                onValueChange={(_, selectedDate) => setDraftDate(selectedDate)}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}
