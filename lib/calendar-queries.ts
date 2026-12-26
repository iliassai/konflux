import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiAuth } from '@/lib/api-auth-context';
import {
  createCalendarEvent,
  getCalendarItems,
  type CalendarEventRequest,
} from '@/lib/calendar-api';

function dateRange(fromDate: Date, toDate: Date) {
  const from = new Date(fromDate);
  from.setHours(0, 0, 0, 0);
  const to = new Date(toDate);
  to.setHours(0, 0, 0, 0);
  return { from: from.toISOString(), to: to.toISOString() };
}

export function useCalendarItemsRangeQuery(fromDate: Date, toDate: Date) {
  const auth = useApiAuth();
  const range = dateRange(fromDate, toDate);
  return useQuery({
    queryKey: ['calendar-items', auth?.userId ?? null, range.from, range.to],
    enabled: auth?.isLoaded === true && Boolean(auth.userId),
    queryFn: async ({ signal }) =>
      (await getCalendarItems(auth?.getToken ?? null, range.from, range.to, signal)).data,
  });
}

export function useCalendarItemsQuery(date: Date) {
  const from = new Date(date);
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + 1);
  return useCalendarItemsRangeQuery(from, to);
}

export function useCreateCalendarEventMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CalendarEventRequest) =>
      createCalendarEvent(auth?.getToken ?? null, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calendar-items'] }),
  });
}
