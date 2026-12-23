import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiAuth } from '@/lib/api-auth-context';
import { createTodo, deleteTodo, getTodos, updateTodo, type TodoWrite } from '@/lib/todos-api';

export const todoKeys = {
  all: ['todos'] as const,
  list: (userId: string | null) => ['todos', 'list', userId] as const,
};

export function useTodosQuery() {
  const auth = useApiAuth();
  return useQuery({
    queryKey: todoKeys.list(auth?.userId ?? null),
    enabled: auth?.isLoaded === true && Boolean(auth.userId),
    queryFn: ({ signal }) => getTodos(auth?.getToken ?? null, signal),
  });
}

export function useCreateTodoMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { title: string; dueDate: string | null; visibility: TodoWrite['visibility'] }) =>
      createTodo(auth?.getToken ?? null, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
}

export function useUpdateTodoMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...request }: { id: string } & TodoWrite) =>
      updateTodo(auth?.getToken ?? null, id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
}

export function useDeleteTodoMutation() {
  const auth = useApiAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTodo(auth?.getToken ?? null, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  });
}
