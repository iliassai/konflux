import { groupsApi } from '@/lib/groups-api';
import type { TokenGetter } from '@/lib/api-auth';

export type WeeklyBlock = {
  id: string;
  weekday: number;
  startsAtMinute: number;
  endsAtMinute: number;
};
export type WeeklyBlocks = { timeZone: string; blocks: WeeklyBlock[] };
export type WeeklyBlocksWrite = {
  timeZone: string;
  blocks: Omit<WeeklyBlock, 'id'>[];
};

export const getWeeklyBlocks = (token: TokenGetter | null, signal?: AbortSignal) =>
  groupsApi<WeeklyBlocks>(token, '/me/availability/weekly-blocks', { signal });

export const replaceWeeklyBlocks = (token: TokenGetter | null, request: WeeklyBlocksWrite) =>
  groupsApi<WeeklyBlocks>(token, '/me/availability/weekly-blocks', {
    method: 'PUT',
    body: request,
  });
