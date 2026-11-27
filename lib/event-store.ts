import { create } from 'zustand';
import { addDays, toCalendarDateKey } from '@/lib/calendar-dates';

export type CalendarEvent = {
  id: string;
  date: string;
  title: string;
  detail: string;
  time: string;
  color: string;
};

type EventStore = {
  events: CalendarEvent[];
};

export const useEventStore = create<EventStore>(() => ({
  events: [
    {
      id: 'event-1',
      date: toCalendarDateKey(new Date()),
      title: 'Algorithms lecture',
      detail: 'Room B12',
      time: '09:00',
      color: '#5E81AC',
    },
    {
      id: 'event-2',
      date: toCalendarDateKey(new Date()),
      title: 'Study group',
      detail: 'Library · titles visible to Group of study of ....',
      time: '14:00',
      color: '#A3BE8C',
    },
    {
      id: 'event-3',
      date: toCalendarDateKey(addDays(new Date(), 2)),
      title: 'Project review',
      detail: 'Room C04',
      time: '11:30',
      color: '#B48EAD',
    },
  ],
}));
