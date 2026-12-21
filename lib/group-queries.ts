import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiAuth } from '@/lib/api-auth-context';
import {
  createGroup,
  createGroupInvite,
  getGroup,
  getGroups,
  joinGroup,
  updateMyGroupVisibility,
  type AvailabilityVisibility,
  type GroupDetail,
} from '@/lib/groups-api';

export const groupKeys = {
  all: ['groups'] as const,
  list: (userId: string | null) => ['groups', 'list', userId] as const,
  detail: (userId: string | null, groupId: string) =>
    ['groups', 'detail', userId, groupId] as const,
};

export function useGroupsQuery() {
  const auth = useApiAuth();
  return useQuery({
    queryKey: groupKeys.list(auth?.userId ?? null),
    enabled: auth?.isLoaded === true && Boolean(auth.userId),
    queryFn: ({ signal }) => getGroups(auth?.getToken ?? null, signal),
  });
}

export function useGroupQuery(groupId: string) {
  const auth = useApiAuth();
  return useQuery({
    queryKey: groupKeys.detail(auth?.userId ?? null, groupId),
    enabled: auth?.isLoaded === true && Boolean(auth.userId),
    queryFn: ({ signal }) => getGroup(auth?.getToken ?? null, groupId, signal),
  });
}

export function useCreateGroupMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, visibility }: { name: string; visibility: AvailabilityVisibility }) =>
      createGroup(auth?.getToken ?? null, name, visibility),
    onSuccess: (created) => {
      queryClient.setQueryData(
        groupKeys.detail(auth?.userId ?? null, created.group.id),
        created.group
      );
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
}

export function useJoinGroupMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      inviteCode,
      visibility,
    }: {
      inviteCode: string;
      visibility: AvailabilityVisibility;
    }) => joinGroup(auth?.getToken ?? null, inviteCode, visibility),
    onSuccess: (membership) => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      queryClient.invalidateQueries({
        queryKey: groupKeys.detail(auth?.userId ?? null, membership.groupId),
      });
    },
  });
}

export function useCreateGroupInviteMutation(groupId: string) {
  const auth = useApiAuth();
  return useMutation({ mutationFn: () => createGroupInvite(auth?.getToken ?? null, groupId) });
}

export function useUpdateGroupVisibilityMutation(groupId: string) {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  const queryKey = groupKeys.detail(auth?.userId ?? null, groupId);
  return useMutation({
    mutationFn: (visibility: AvailabilityVisibility) =>
      updateMyGroupVisibility(auth?.getToken ?? null, groupId, visibility),
    onMutate: async (visibility) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<GroupDetail>(queryKey);
      queryClient.setQueryData<GroupDetail>(queryKey, (current) =>
        current ? { ...current, availabilityVisibility: visibility } : current
      );
      return { previous };
    },
    onError: (_error, _visibility, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
}
