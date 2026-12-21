import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiAuth } from '@/lib/api-auth-context';
import { useGroupsQuery } from '@/lib/group-queries';
import {
  confirmPlan,
  createPlan,
  getGroupPlans,
  getPlan,
  getPlanCandidates,
  replacePlanResponse,
  type CandidateRequest,
  type PlanDetail,
  type PlanStatus,
} from '@/lib/plans-api';

export const planKeys = {
  all: ['plans'] as const,
  groupLists: (userId: string | null, groupIds: string[], status?: PlanStatus) =>
    ['plans', 'groups', userId, [...groupIds].sort(), status ?? 'all'] as const,
  detail: (userId: string | null, planId: string) => ['plans', 'detail', userId, planId] as const,
  candidates: (userId: string | null, groupId: string, request: CandidateRequest | null) =>
    ['plans', 'candidates', userId, groupId, request] as const,
};

export function usePlanCandidatesQuery(groupId: string, request: CandidateRequest | null) {
  const auth = useApiAuth();
  return useQuery({
    queryKey: planKeys.candidates(auth?.userId ?? null, groupId, request),
    enabled: auth?.isLoaded === true && Boolean(auth.userId && groupId && request),
    queryFn: ({ signal }) => getPlanCandidates(auth?.getToken ?? null, groupId, request!, signal),
  });
}

export function useGroupPlanListsQuery(groupIds: string[], status?: PlanStatus) {
  const auth = useApiAuth();
  return useQuery({
    queryKey: planKeys.groupLists(auth?.userId ?? null, groupIds, status),
    enabled: auth?.isLoaded === true && Boolean(auth.userId) && groupIds.length > 0,
    queryFn: async ({ signal }) => {
      const pages = await Promise.all(
        groupIds.map((groupId) => getGroupPlans(auth?.getToken ?? null, groupId, status, signal))
      );
      return pages.flatMap((page) => page.data);
    },
  });
}

export function useAllGroupPlansQuery(status?: PlanStatus) {
  const groupsQuery = useGroupsQuery();
  const groupIds = groupsQuery.data?.map((group) => group.id) ?? [];
  const plansQuery = useGroupPlanListsQuery(groupIds, status);
  return {
    ...plansQuery,
    data: plansQuery.data ?? [],
    groups: groupsQuery.data ?? [],
    isLoading: groupsQuery.isLoading || (groupIds.length > 0 && plansQuery.isLoading),
    isError: groupsQuery.isError || plansQuery.isError,
    error: groupsQuery.error ?? plansQuery.error,
    refetch: async () => {
      await Promise.all([groupsQuery.refetch(), plansQuery.refetch()]);
    },
  };
}

export function usePlanQuery(planId: string) {
  const auth = useApiAuth();
  return useQuery({
    queryKey: planKeys.detail(auth?.userId ?? null, planId),
    enabled: auth?.isLoaded === true && Boolean(auth.userId && planId),
    queryFn: ({ signal }) => getPlan(auth?.getToken ?? null, planId, signal),
  });
}

function invalidatePlanReads(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: planKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['groups'] });
}

export function useCreatePlanMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      request,
    }: {
      groupId: string;
      request: Parameters<typeof createPlan>[2];
    }) => createPlan(auth?.getToken ?? null, groupId, request),
    onSuccess: (plan) => {
      queryClient.setQueryData(planKeys.detail(auth?.userId ?? null, plan.id), plan);
      invalidatePlanReads(queryClient);
    },
  });
}

export function useReplacePlanResponseMutation(planId: string) {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  const key = planKeys.detail(auth?.userId ?? null, planId);
  return useMutation({
    mutationFn: (availableSlotIds: string[]) =>
      replacePlanResponse(auth?.getToken ?? null, planId, availableSlotIds),
    onSuccess: (plan: PlanDetail) => {
      queryClient.setQueryData(key, plan);
      invalidatePlanReads(queryClient);
    },
  });
}

export function useConfirmPlanMutation(planId: string) {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  const key = planKeys.detail(auth?.userId ?? null, planId);
  return useMutation({
    mutationFn: (slotId: string) => confirmPlan(auth?.getToken ?? null, planId, slotId),
    onSuccess: (plan: PlanDetail) => {
      queryClient.setQueryData(key, plan);
      invalidatePlanReads(queryClient);
      void queryClient.invalidateQueries({ queryKey: ['calendar-items'] });
    },
  });
}
