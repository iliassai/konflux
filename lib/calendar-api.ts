import { groupsApi } from '@/lib/groups-api';
import type { TokenGetter } from '@/lib/api-auth';

export type CalendarItem = {
  id: string;
  sourceType: 'event' | 'confirmed_plan';
  sourceId: string;
  groupId: string | null;
  title: string;
  details: string | null;
  startsAt: string;
  endsAt: string;
  blocksAvailability: boolean;
};

export type CalendarEventRequest = {
  title: string;
  details: string | null;
  startsAt: string;
  endsAt: string;
  blocksAvailability: boolean;
};

export type CalendarEventResponse = CalendarEventRequest & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export function getCalendarItems(
  token: TokenGetter | null,
  from: string,
  to: string,
  signal?: AbortSignal
) {
  const query = new URLSearchParams({ from, to });
  return groupsApi<{ data: CalendarItem[] }>(token, `/calendar-items?${query.toString()}`, {
    signal,
  });
}

export function createCalendarEvent(token: TokenGetter | null, request: CalendarEventRequest) {
  return groupsApi<CalendarEventResponse>(token, '/calendar-events', {
    method: 'POST',
    body: request,
  });
}
