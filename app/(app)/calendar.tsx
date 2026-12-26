import { Text } from '@/components/ui/text';
import { TodoList } from '@/components/todo-component';
import { EventList } from '@/components/events/event-list';
import { ScrollView, View } from 'react-native';
import { useMemo, useState } from 'react';
import { CalendarHeader, type CalendarView } from '@/components/calendar/calendar-header';
import { WeekDateSelector } from '@/components/calendar/week-date-selector';
import { VotePromptCard } from '@/components/events/vote-prompt-card';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { MonthDateSelector } from '@/components/calendar/month-date-selector';
import { PlanVoteModal } from '@/components/events/plan-vote-modal';
import { CalendarItemComposer } from '@/components/calendar/calendar-item-composer';
import { useAllGroupPlansQuery, usePlanQuery } from '@/lib/plan-queries';
import { addDays, startOfWeek, toCalendarDateKey } from '@/lib/calendar-dates';
import { useCalendarItemsRangeQuery } from '@/lib/calendar-queries';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import { Button } from '@/components/ui/button';

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>('week');
  const [activeVotePlanId, setActiveVotePlanId] = useState<string | null>(null);
  const [isAddItemVisible, setIsAddItemVisible] = useState(false);
  const gridStart =
    view === 'week'
      ? startOfWeek(selectedDate)
      : startOfWeek(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  const gridEnd = addDays(gridStart, view === 'week' ? 7 : 42);
  const visibleCalendarItemsQuery = useCalendarItemsRangeQuery(gridStart, gridEnd);
  const eventDateKeys = useMemo(() => {
    const days = new Set<string>();
    const items = visibleCalendarItemsQuery.data ?? [];

    for (const item of items) {
      const startsAt = new Date(item.startsAt);
      const endsAt = new Date(item.endsAt);
      for (let day = gridStart; day < gridEnd; day = addDays(day, 1)) {
        const nextDay = addDays(day, 1);
        if (startsAt < nextDay && endsAt > day) days.add(toCalendarDateKey(day));
      }
    }

    return days;
  }, [gridEnd, gridStart, visibleCalendarItemsQuery.data]);
  const plansQuery = useAllGroupPlansQuery('voting');
  const activeVotePlan =
    plansQuery.data.find(
      (plan) => plan.currentUserIsParticipant && !plan.currentUserHasResponded
    ) ?? plansQuery.data.find((plan) => plan.currentUserIsParticipant);
  const activeVoteGroup = plansQuery.groups.find((group) => group.id === activeVotePlan?.groupId);
  const selectedVotePlanQuery = usePlanQuery(activeVotePlanId ?? '');

  return (
    <View className="bg-background flex-1">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-5 px-5 pb-24 pt-10">
        <CalendarHeader
          date={selectedDate}
          view={view}
          onViewChange={setView}
          onTodayPress={() => setSelectedDate(new Date())}
        />
        <Animated.View
          key={view}
          entering={FadeInDown.duration(220)}
          exiting={FadeOutUp.duration(160)}
          layout={LinearTransition.duration(220)}>
          {view === 'week' ? (
            <WeekDateSelector
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              eventDateKeys={eventDateKeys}
            />
          ) : (
            <MonthDateSelector
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              eventDateKeys={eventDateKeys}
            />
          )}
        </Animated.View>
        {plansQuery.isError ? (
          <View className="gap-2">
            <Text variant="bodySecondary">
              {plansQuery.error instanceof Error
                ? `Could not load pending plan votes: ${plansQuery.error.message}`
                : 'Could not load pending plan votes.'}
            </Text>
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onPress={() => void plansQuery.refetch()}>
              <Text>Retry</Text>
            </Button>
          </View>
        ) : null}
        {activeVotePlan ? (
          <VotePromptCard
            title={activeVotePlan.title}
            message={`${activeVoteGroup?.name ?? 'Group'} · ${Math.max(0, activeVotePlan.participantCount - activeVotePlan.responseCount)} remaining · ${activeVotePlan.responseCount}/${activeVotePlan.participantCount} voted`}
            hasVoted={activeVotePlan.currentUserHasResponded}
            votedLabel="Edit vote"
            onVote={() => setActiveVotePlanId(activeVotePlan.id)}
          />
        ) : null}
        <View className="gap-3">
          <Text variant="sectionLabel">Events</Text>
          <EventList date={selectedDate} />
        </View>
        <View className="gap-3">
          <Text variant="sectionLabel">To do</Text>
          <TodoList />
        </View>
      </ScrollView>
      <FloatingActionButton
        accessibilityLabel="Add event or to-do"
        onPress={() => setIsAddItemVisible(true)}
      />
      <CalendarItemComposer
        visible={isAddItemVisible}
        selectedDate={selectedDate}
        onClose={() => setIsAddItemVisible(false)}
      />
      <PlanVoteModal
        plan={selectedVotePlanQuery.data ?? null}
        isLoading={activeVotePlanId !== null && selectedVotePlanQuery.isLoading}
        loadError={
          selectedVotePlanQuery.error instanceof Error ? selectedVotePlanQuery.error.message : null
        }
        onRetry={() => void selectedVotePlanQuery.refetch()}
        groupName={
          plansQuery.groups.find((group) => group.id === selectedVotePlanQuery.data?.groupId)
            ?.name ?? 'Group'
        }
        visible={activeVotePlanId !== null}
        onClose={() => setActiveVotePlanId(null)}
      />
    </View>
  );
}
