import { create } from 'zustand';
import { useGroupStore, isGroupMember } from '@/lib/group-store';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import { createMockId } from '@/lib/mock-id';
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

type CreateProposalInput = {
  groupId: string;
  title: string;
  durationMinutes: number;
  slots: PlanSlot[];
};

type PlanStore = {
  plans: Plan[];
  responses: PlanResponse[];
  createProposal: (input: CreateProposalInput) => Plan | null;
  submitVote: (planId: string, memberId: string, availableSlotIds: string[]) => void;
  confirmPlan: (planId: string, slotId: string, memberId: string) => boolean;
};

const valorantSlots = [
  nextWeekdaySlot(5, 19, 120),
  nextWeekdaySlot(6, 20, 120),
];
const confirmedSlot = nextWeekdaySlot(0, 12, 90);

export const usePlanStore = create<PlanStore>((set, get) => ({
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
    const cleanTitle = title.trim();
    const groupExists = useGroupStore.getState().groups.some((group) => group.id === groupId);
    const validDuration = Number.isInteger(durationMinutes) && durationMinutes >= 30 && durationMinutes <= 720;
    const validSlots = slots.length > 0 && slots.every((slot) => {
      const start = Date.parse(slot.startsAt);
      const end = Date.parse(slot.endsAt);
      return Boolean(slot.id) && Number.isFinite(start) && Number.isFinite(end) &&
        start >= Date.now() && end > start && end - start === durationMinutes * 60_000;
    });
    const uniqueSlotIds = new Set(slots.map((slot) => slot.id));
    const uniqueSlotTimes = new Set(slots.map((slot) => `${slot.startsAt}|${slot.endsAt}`));
    if (!cleanTitle || cleanTitle.length > 80 || !groupExists ||
        !isGroupMember(useGroupStore.getState().memberships, groupId, CURRENT_USER_ID) ||
        !validDuration || !validSlots || uniqueSlotIds.size !== slots.length || uniqueSlotTimes.size !== slots.length) return null;

    const plan: Plan = {
      id: createMockId('plan'),
      groupId,
      createdBy: CURRENT_USER_ID,
      title: cleanTitle,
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
      if (!plan || plan.status !== 'voting' ||
          !isGroupMember(useGroupStore.getState().memberships, plan.groupId, memberId)) return state;
      const validSlotIds = [...new Set(availableSlotIds.filter((slotId) =>
        plan.slots.some((slot) => slot.id === slotId)
      ))];
      const response: PlanResponse = { planId, memberId, availableSlotIds: validSlotIds };
      const hasResponse = state.responses.some((item) => item.planId === planId && item.memberId === memberId);

      return {
        responses: hasResponse
          ? state.responses.map((item) => item.planId === planId && item.memberId === memberId ? response : item)
          : [...state.responses, response],
      };
    }),
  confirmPlan: (planId, slotId, memberId) => {
    const state = get();
    const plan = state.plans.find((item) => item.id === planId);
    if (!plan || plan.status !== 'voting' || plan.createdBy !== memberId ||
        !isGroupMember(useGroupStore.getState().memberships, plan.groupId, memberId)) return false;
    const slot = plan.slots.find((item) => item.id === slotId);
    const memberships = useGroupStore.getState().memberships;
    const voteCount = state.responses.filter((response) =>
      response.planId === planId && response.availableSlotIds.includes(slotId) &&
      isGroupMember(memberships, plan.groupId, response.memberId)
    ).length;
    if (!slot || voteCount === 0) return false;

    const group = useGroupStore.getState().groups.find((item) => item.id === plan.groupId);
    const eventAdded = useEventStore.getState().addConfirmedPlanEvent({
      planId,
      groupId: plan.groupId,
      title: plan.title,
      groupName: group?.name ?? 'Group',
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
    });
    if (!eventAdded) return false;
    set((current) => ({
      plans: current.plans.map((item) => item.id === planId
        ? { ...item, status: 'confirmed', confirmedSlotId: slotId }
        : item),
    }));
    return true;
  },
}));
