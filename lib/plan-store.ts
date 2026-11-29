import { create } from 'zustand';
import { CURRENT_USER_ID, useGroupStore } from '@/lib/group-store';
import { useEventStore } from '@/lib/event-store';

export type PlanStatus = 'draft' | 'voting' | 'confirmed' | 'cancelled';

export type PlanSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
};

export type PlanResponse = {
  planId: string;
  memberId: string;
  availableSlotIds: string[];
};

export type Plan = {
  id: string;
  groupId: string;
  createdBy: string;
  title: string;
  durationMinutes: number;
  status: PlanStatus;
  slots: PlanSlot[];
  confirmedSlotId?: string;
};

function nextWeekdaySlot(dayOfWeek: number, hour: number, durationMinutes: number): PlanSlot {
  const startsAt = new Date();
  const daysAhead = (dayOfWeek - startsAt.getDay() + 7) % 7 || 7;
  startsAt.setDate(startsAt.getDate() + daysAhead);
  startsAt.setHours(hour, 0, 0, 0);
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);

  return {
    id: `slot-${dayOfWeek}-${hour}`,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
  };
}

type PlanStore = {
  plans: Plan[];
  responses: PlanResponse[];
  createProposal: (input: {
    groupId: string;
    title: string;
    durationMinutes: number;
    slots: PlanSlot[];
  }) => Plan;
  submitVote: (planId: string, memberId: string, availableSlotIds: string[]) => void;
  confirmPlan: (planId: string, slotId: string, memberId: string) => boolean;
};

const valorantSlots = [
  nextWeekdaySlot(5, 19, 120),
  nextWeekdaySlot(6, 20, 120),
];
const confirmedSlot = nextWeekdaySlot(0, 12, 90);

function isGroupMember(groupId: string, memberId: string) {
  const { groups, memberships } = useGroupStore.getState();
  const group = groups.find((item) => item.id === groupId);
  return Boolean(
    group?.memberIds.includes(memberId) ||
    memberships.some((membership) => membership.groupId === groupId && membership.userId === memberId)
  );
}

export const usePlanStore = create<PlanStore>((set) => ({
  plans: [
    {
      id: 'valorant-night',
      groupId: 'gaming-crew',
      createdBy: 'sam',
      title: 'Valorant night',
      durationMinutes: 120,
      status: 'voting',
      slots: valorantSlots,
    },
    {
      id: 'group-project-sync',
      groupId: 'study-group',
      createdBy: CURRENT_USER_ID,
      title: 'Group project sync',
      durationMinutes: 60,
      status: 'draft',
      slots: [],
    },
    {
      id: 'family-lunch',
      groupId: 'family',
      createdBy: 'mona',
      title: 'Family lunch',
      durationMinutes: 90,
      status: 'confirmed',
      slots: [confirmedSlot],
      confirmedSlotId: confirmedSlot.id,
    },
  ],
  responses: [
    { planId: 'valorant-night', memberId: 'sam', availableSlotIds: [valorantSlots[0].id] },
  ],
  createProposal: ({ groupId, title, durationMinutes, slots }) => {
    const plan: Plan = {
      id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      groupId,
      createdBy: CURRENT_USER_ID,
      title: title.trim(),
      durationMinutes,
      status: 'voting',
      slots,
    };
    set((state) => ({
      plans: [...state.plans, plan],
      responses: [...state.responses, {
        planId: plan.id,
        memberId: CURRENT_USER_ID,
        availableSlotIds: slots.map((slot) => slot.id),
      }],
    }));
    return plan;
  },
  submitVote: (planId, memberId, availableSlotIds) =>
    set((state) => {
      const plan = state.plans.find((item) => item.id === planId);
      if (!plan || plan.status !== 'voting' || !isGroupMember(plan.groupId, memberId)) return state;
      const validSlotIds = availableSlotIds.filter((slotId) => plan.slots.some((slot) => slot.id === slotId));
      const response: PlanResponse = { planId, memberId, availableSlotIds: validSlotIds };
      const hasResponse = state.responses.some((item) => item.planId === planId && item.memberId === memberId);

      return {
        responses: hasResponse
          ? state.responses.map((item) => item.planId === planId && item.memberId === memberId ? response : item)
          : [...state.responses, response],
      };
    }),
  confirmPlan: (planId, slotId, memberId) => {
    const state = usePlanStore.getState();
    const plan = state.plans.find((item) => item.id === planId);
    if (!plan || plan.status !== 'voting' || plan.createdBy !== memberId || !isGroupMember(plan.groupId, memberId)) return false;
    const slot = plan.slots.find((item) => item.id === slotId);
    if (!slot) return false;
    const group = useGroupStore.getState().groups.find((item) => item.id === plan.groupId);

    set((current) => ({
      plans: current.plans.map((item) => item.id === planId
        ? { ...item, status: 'confirmed', confirmedSlotId: slotId }
        : item),
    }));
    useEventStore.getState().addConfirmedPlanEvent({
      planId,
      groupId: plan.groupId,
      title: plan.title,
      groupName: group?.name ?? 'Group',
      startsAt: slot.startsAt,
      durationMinutes: plan.durationMinutes,
    });
    return true;
  },
}));
