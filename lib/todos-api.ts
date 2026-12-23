import { groupsApi } from '@/lib/groups-api';
import type { TokenGetter } from '@/lib/api-auth';

export type TodoVisibility = 'hidden' | 'titleOnly' | 'public';
export type TodoItem = {
  id: string;
  title: string;
  dueDate: string | null;
  isCompleted: boolean | null;
  visibility: TodoVisibility;
  isOwner: boolean;
};
export type TodoWrite = {
  title: string;
  dueDate: string | null;
  visibility: TodoVisibility;
  isCompleted: boolean;
};
type TodoPage = { data: TodoItem[]; nextCursor: string | null };

export async function getTodos(token: TokenGetter | null, signal?: AbortSignal) {
  const data: TodoItem[] = [];
  let cursor: string | null = null;
  do {
    const query = new URLSearchParams({ status: 'all', limit: '100' });
    if (cursor) query.set('cursor', cursor);
    const page = await groupsApi<TodoPage>(token, `/todos?${query}`, { signal });
    data.push(...page.data);
    cursor = page.nextCursor;
  } while (cursor);
  return data;
}

export const createTodo = (token: TokenGetter | null, request: Omit<TodoWrite, 'isCompleted'>) =>
  groupsApi<TodoItem>(token, '/todos', {
    method: 'POST',
    body: request,
  });

export const updateTodo = (token: TokenGetter | null, id: string, request: TodoWrite) =>
  groupsApi<TodoItem>(token, `/todos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: request,
  });

export const deleteTodo = (token: TokenGetter | null, id: string) =>
  groupsApi<void>(token, `/todos/${encodeURIComponent(id)}`, { method: 'DELETE' });
