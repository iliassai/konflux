import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiAuth } from '@/lib/api-auth-context';
import { getWeeklyBlocks, replaceWeeklyBlocks, type WeeklyBlocksWrite } from '@/lib/availability-api';

export const availabilityKeys = {
  all: ['weekly-availability'] as const,
  current: (userId: string | null) => ['weekly-availability', userId] as const,
};

export function useWeeklyAvailabilityQuery() {
  const auth = useApiAuth();
  return useQuery({
    queryKey: availabilityKeys.current(auth?.userId ?? null),
    enabled: auth?.isLoaded === true && Boolean(auth.userId),
    queryFn: ({ signal }) => getWeeklyBlocks(auth?.getToken ?? null, signal),
  });
}

export function useReplaceWeeklyAvailabilityMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: WeeklyBlocksWrite) => replaceWeeklyBlocks(auth?.getToken ?? null, request),
    onSuccess: (result) => {
      queryClient.setQueryData(availabilityKeys.current(auth?.userId ?? null), result);
    },
  });
}
