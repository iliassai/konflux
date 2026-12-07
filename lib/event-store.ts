import { create } from 'zustand';
import { addDays, toCalendarDateKey } from '@/lib/calendar-dates';

export type CalendarEvent = {
  id: string;
  date: string;
  groupId?: string;
  planId?: string;
  title: string;
  detail: string;
  time: string;
  durationMinutes: number;
  accent: 'primary' | 'positive' | 'violet';
};

type EventStore = {
  events: CalendarEvent[];
  addEvent: (input: Omit<CalendarEvent, 'id' | 'accent'>) => void;
  addConfirmedPlanEvent: (input: {
    planId: string;
    groupId: string;
    title: string;
    groupName: string;
    startsAt: string;
    durationMinutes: number;
  }) => void;
};

export const useEventStore = create<EventStore>((set) => ({
  events: [
    {
      id: 'event-1',
      date: toCalendarDateKey(new Date()),
      title: 'Algorithms lecture',
      detail: 'Room B12',
      time: '09:00',
      durationMinutes: 90,
      accent: 'primary',
    },
    {
      id: 'event-2',
      date: toCalendarDateKey(new Date()),
      title: 'Study group',
      detail: 'Library · titles visible to Group of study of ....',
      time: '14:00',
      durationMinutes: 120,
      accent: 'positive',
    },
    {
      id: 'event-3',
      date: toCalendarDateKey(addDays(new Date(), 2)),
      title: 'Project review',
      detail: 'Room C04',
      time: '11:30',
      durationMinutes: 60,
      accent: 'violet',
    },
  ],
  addEvent: (input) =>
    set((state) => ({
      events: [
        ...state.events,
        {
          ...input,
          id: `event-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          accent: 'primary',
        },
      ],
    })),
  addConfirmedPlanEvent: (input) =>
    set((state) => {
      if (state.events.some((event) => event.planId === input.planId)) return state;
      const startsAt = new Date(input.startsAt);
      return {
        events: [
          ...state.events,
          {
            id: `plan-event-${input.planId}`,
            planId: input.planId,
            groupId: input.groupId,
            date: toCalendarDateKey(startsAt),
            title: input.title,
            detail: `${input.groupName} · confirmed plan`,
            time: `${String(startsAt.getHours()).padStart(2, '0')}:${String(startsAt.getMinutes()).padStart(2, '0')}`,
            durationMinutes: input.durationMinutes,
            accent: 'primary',
          },
        ],
      };
    }),
}));
