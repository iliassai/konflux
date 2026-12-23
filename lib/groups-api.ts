import type { TokenGetter } from '@/lib/api-auth';

export type AvailabilityVisibility = 'hidden' | 'busy_only' | 'titles' | 'full';

export type GroupSummary = {
  id: string;
  name: string;
  role: 'owner' | 'member';
  availabilityVisibility: AvailabilityVisibility;
  createdAt: string;
  memberCount: number;
  pendingPlanCount: number;
  nextConfirmedPlanStartsAt: string | null;
};

export type GroupMember = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  availabilityVisibility: AvailabilityVisibility;
  joinedAt: string;
};

export type GroupDetail = GroupSummary & { members: GroupMember[] };
export type GroupInvite = {
  id: string;
  groupId: string;
  inviteCode: string;
  expiresAt: string | null;
};
export type CreatedGroup = { group: GroupDetail; invite: GroupInvite };
export type GroupMembership = { groupId: string; userId: string; role: string; joinedAt: string };

const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function groupsApi<T>(
  tokenGetter: TokenGetter | null,
  path: string,
  options: { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; signal?: AbortSignal } = {}
): Promise<T> {
  if (!apiBaseUrl) throw new ApiError('Set EXPO_PUBLIC_API_URL in the app .env file.', 0);
  if (!tokenGetter) throw new ApiError('Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY and sign in.', 0);
  const token = await tokenGetter();
  if (!token) throw new ApiError('Sign in to Clerk before using groups.', 401);

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl.replace(/\/$/, '')}${path}`, {
      method: options.method ?? 'GET',
      signal: options.signal,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(
      'Could not reach the Konflux API. Check its address and network connection.',
      0
    );
  }

  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const problem = (await response.json()) as { detail?: string; title?: string };
      message = problem.detail ?? problem.title ?? message;
    } catch {
      // Keep the safe status-based fallback when the response is not Problem Details JSON.
    }
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const getGroups = (token: TokenGetter | null, signal?: AbortSignal) =>
  groupsApi<GroupSummary[]>(token, '/groups', { signal });
export const getGroup = (token: TokenGetter | null, groupId: string, signal?: AbortSignal) =>
  groupsApi<GroupDetail>(token, `/groups/${encodeURIComponent(groupId)}`, { signal });
export const createGroup = (
  token: TokenGetter | null,
  name: string,
  availabilityVisibility: AvailabilityVisibility
) =>
  groupsApi<CreatedGroup>(token, '/groups', {
    method: 'POST',
    body: { name, availabilityVisibility },
  });
export const createGroupInvite = (token: TokenGetter | null, groupId: string) =>
  groupsApi<GroupInvite>(token, `/groups/${encodeURIComponent(groupId)}/invites`, {
    method: 'POST',
  });
export const joinGroup = (
  token: TokenGetter | null,
  inviteCode: string,
  availabilityVisibility: AvailabilityVisibility
) =>
  groupsApi<GroupMembership>(token, '/group-memberships', {
    method: 'POST',
    body: { inviteCode, availabilityVisibility },
  });
export const updateMyGroupVisibility = (
  token: TokenGetter | null,
  groupId: string,
  availabilityVisibility: AvailabilityVisibility
) =>
  groupsApi<void>(token, `/groups/${encodeURIComponent(groupId)}/members/me`, {
    method: 'PATCH',
    body: { availabilityVisibility },
  });

export function inviteCodeFromInput(input: string): string {
  const value = input.trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    return decodeURIComponent(url.pathname.split('/').filter(Boolean).at(-1) ?? '');
  } catch {
    return value;
  }
}
