import { create } from 'zustand';
import { addDays, toCalendarDateKey } from '@/lib/calendar-dates';
import { createMockId } from '@/lib/mock-id';
import { CURRENT_USER_ID } from '@/lib/mock-user';

export type CalendarEvent = {
  id: string;
  ownerId: string;
  startsAt: string;
  endsAt: string;
  groupId?: string;
  planId?: string;
  title: string;
  detail: string;
  accent: 'primary' | 'positive' | 'violet';
};

type EventStore = {
  events: CalendarEvent[];
  addEvent: (input: Omit<CalendarEvent, 'id' | 'accent' | 'ownerId'>) => boolean;
  addConfirmedPlanEvent: (input: {
    planId: string;
    groupId: string;
    title: string;
    groupName: string;
    startsAt: string;
    endsAt: string;
  }) => boolean;
};

function makeSeedEvent(id: string, date: Date, startTime: string, durationMinutes: number, title: string, detail: string, accent: CalendarEvent['accent']): CalendarEvent {
  const [hour, minute] = startTime.split(':').map(Number);
  const startsAt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  return {
    id,
    ownerId: CURRENT_USER_ID,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    title,
    detail,
    accent,
  };
}

export const useEventStore = create<EventStore>((set, get) => ({
  events: [
    makeSeedEvent('event-1', new Date(), '09:00', 90, 'Algorithms lecture', 'Room B12', 'primary'),
    makeSeedEvent('event-2', new Date(), '14:00', 120, 'Study group', 'Library · titles visible to Group of study of ....', 'positive'),
    makeSeedEvent('event-3', addDays(new Date(), 2), '11:30', 60, 'Project review', 'Room C04', 'violet'),
  ],
  addEvent: (input) => {
    const start = Date.parse(input.startsAt);
    const end = Date.parse(input.endsAt);
    if (!input.title.trim() || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false;
    set((state) => ({
      events: [
        ...state.events,
        {
          ...input,
          title: input.title.trim(),
          ownerId: CURRENT_USER_ID,
          id: createMockId('event'),
          accent: 'primary',
        },
      ],
    }));
    return true;
  },
  addConfirmedPlanEvent: (input) => {
    if (get().events.some((event) => event.planId === input.planId)) return true;
    const start = Date.parse(input.startsAt);
    const end = Date.parse(input.endsAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return false;
    set((state) => ({
      events: [
        ...state.events,
        {
          id: `plan-event-${input.planId}`,
          ownerId: CURRENT_USER_ID,
          planId: input.planId,
          groupId: input.groupId,
          startsAt: input.startsAt,
          endsAt: input.endsAt,
          title: input.title,
          detail: `${input.groupName} · confirmed plan`,
          accent: 'primary',
        },
      ],
    }));
    return true;
  },
}));

export function getEventDateKey(event: CalendarEvent) {
  return toCalendarDateKey(new Date(event.startsAt));
}
