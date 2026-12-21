import { groupsApi } from '@/lib/groups-api';
import type { TokenGetter } from '@/lib/api-auth';

export type CandidateRequest = {
  title: string;
  durationMinutes: number;
  fromDate: string;
  toDate: string;
};

export type CandidateSlot = {
  startsAt: string;
  endsAt: string;
  availableCount: number;
  totalMembers: number;
};

export type CandidateResponse = { slots: CandidateSlot[]; participantCount: number };
export type PlanStatus = 'draft' | 'voting' | 'confirmed' | 'cancelled';
export type PlanSlotInput = { startsAt: string; endsAt: string };
export type PlanSlotResult = PlanSlotInput & { id: string; voteCount: number };
export type PlanDetail = {
  id: string;
  groupId: string;
  createdBy: string;
  title: string;
  durationMinutes: number;
  searchFrom: string;
  searchUntil: string;
  status: PlanStatus;
  slots: PlanSlotResult[];
  participantCount: number;
  responseCount: number;
  currentUserIsParticipant: boolean;
  currentUserIsCreator: boolean;
  currentUserHasResponded: boolean;
  currentUserAvailableSlotIds: string[];
  confirmedSlotId: string | null;
  createdAt: string;
};
export type PlanSummary = {
  id: string;
  groupId: string;
  createdBy: string;
  title: string;
  durationMinutes: number;
  status: PlanStatus;
  slotCount: number;
  participantCount: number;
  responseCount: number;
  currentUserIsParticipant: boolean;
  currentUserHasResponded: boolean;
  confirmedSlotId: string | null;
  createdAt: string;
};
export type PlanPage = { data: PlanSummary[]; nextCursor: string | null };
export type CreatePlanRequest = {
  title: string;
  durationMinutes: number;
  searchFrom: string;
  searchUntil: string;
  slots: PlanSlotInput[];
};

export function getPlanCandidates(
  token: TokenGetter | null,
  groupId: string,
  request: CandidateRequest,
  signal?: AbortSignal
) {
  return groupsApi<CandidateResponse>(
    token,
    `/groups/${encodeURIComponent(groupId)}/plan-candidates`,
    {
      method: 'POST',
      body: request,
      signal,
    }
  );
}

export function getGroupPlans(
  token: TokenGetter | null,
  groupId: string,
  status?: PlanStatus,
  signal?: AbortSignal
) {
  const query = new URLSearchParams({ limit: '100' });
  if (status) query.set('status', status);
  return groupsApi<PlanPage>(
    token,
    `/groups/${encodeURIComponent(groupId)}/plans?${query.toString()}`,
    { signal }
  );
}

export function getPlan(token: TokenGetter | null, planId: string, signal?: AbortSignal) {
  return groupsApi<PlanDetail>(token, `/plans/${encodeURIComponent(planId)}`, { signal });
}

export function createPlan(token: TokenGetter | null, groupId: string, request: CreatePlanRequest) {
  return groupsApi<PlanDetail>(token, `/groups/${encodeURIComponent(groupId)}/plans`, {
    method: 'POST',
    body: request,
  });
}

export function replacePlanResponse(
  token: TokenGetter | null,
  planId: string,
  availableSlotIds: string[]
) {
  return groupsApi<PlanDetail>(token, `/plans/${encodeURIComponent(planId)}/responses/me`, {
    method: 'PUT',
    body: { availableSlotIds },
  });
}

export function confirmPlan(token: TokenGetter | null, planId: string, slotId: string) {
  return groupsApi<PlanDetail>(token, `/plans/${encodeURIComponent(planId)}/confirmation`, {
    method: 'POST',
    body: { slotId },
  });
}
