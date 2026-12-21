import { Text } from '@/components/ui/text';
import { TodoList } from '@/components/todo-component';
import { EventList } from '@/components/events/event-list';
import { ScrollView, View } from 'react-native';
import { useState } from 'react';
import { CalendarHeader, type CalendarView } from '@/components/calendar/calendar-header';
import { WeekDateSelector } from '@/components/calendar/week-date-selector';
import { VotePromptCard } from '@/components/events/vote-prompt-card';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { MonthDateSelector } from '@/components/calendar/month-date-selector';
import { PlanVoteModal } from '@/components/events/plan-vote-modal';
import { CalendarItemComposer } from '@/components/calendar/calendar-item-composer';
import { getGroupMemberIds, isGroupMember, useGroupStore } from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import { usePlanStore } from '@/lib/plan-store';
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [view, setView] = useState<CalendarView>('week');
  const [activeVotePlanId, setActiveVotePlanId] = useState<string | null>(null);
  const [isAddItemVisible, setIsAddItemVisible] = useState(false);
  const plans = usePlanStore((state) => state.plans);
  const responses = usePlanStore((state) => state.responses);
  const groups = useGroupStore((state) => state.groups);
  const memberships = useGroupStore((state) => state.memberships);
  const activeVotePlan = plans.find((plan) => {
    if (plan.status !== 'voting') return false;
    const group = groups.find((item) => item.id === plan.groupId);
    return Boolean(group && isGroupMember(memberships, plan.groupId, CURRENT_USER_ID));
  });
  const activeVoteGroup = activeVotePlan
    ? groups.find((group) => group.id === activeVotePlan.groupId)
    : undefined;
  const activeVoteMemberIds = activeVotePlan && activeVoteGroup
    ? getGroupMemberIds(memberships, activeVotePlan.groupId)
    : [];
  const activeVoteResponses = activeVotePlan
    ? responses.filter((response) => response.planId === activeVotePlan.id && activeVoteMemberIds.includes(response.memberId))
    : [];
  const answeredCount = new Set(activeVoteResponses.map((response) => response.memberId)).size;
  const remainingCount = Math.max(0, activeVoteMemberIds.length - answeredCount);
  const currentUserHasVoted = activeVoteResponses.some((response) => response.memberId === CURRENT_USER_ID);

  return (
      <View className="flex-1 bg-background">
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
            <WeekDateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
          ) : (
            <MonthDateSelector selectedDate={selectedDate} onDateChange={setSelectedDate} />
          )}
        </Animated.View>
        {activeVotePlan && (
          <VotePromptCard
            title={activeVotePlan.title}
            message={`${activeVoteGroup?.name ?? 'Group'} · ${remainingCount} remaining · ${answeredCount}/${activeVoteMemberIds.length} voted`}
            hasVoted={currentUserHasVoted}
            votedLabel="Edit vote"
            onVote={() => setActiveVotePlanId(activeVotePlan.id)}
          />
        )}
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
          plan={plans.find((plan) => plan.id === activeVotePlanId) ?? null}
          groupName={activeVoteGroup?.name ?? 'Group'}
          visible={activeVotePlanId !== null}
          onClose={() => setActiveVotePlanId(null)}
        />
      </View>
  );
}
