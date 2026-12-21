import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TodoCheckbox } from '@/components/todo-checkbox';
import { Text } from '@/components/ui/text';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { CURRENT_USER_ID } from '@/lib/mock-user';
import { useTodoStore } from '@/lib/todo-store';
import { View } from 'react-native';

function formatDueDate(dueDate: string, done: boolean) {
  const [year, month, day] = dueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = toCalendarDateKey(new Date());

  if (dueDate === today) return { label: 'Due today', overdue: false };

  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date);
  const overdue = !done && dueDate < today;

  return {
    label: overdue ? `Overdue · ${formattedDate}` : `Due ${formattedDate}`,
    overdue,
  };
}

export function TodoList() {
  const allTodos = useTodoStore((state) => state.todos);
  const todos = allTodos.filter((todo) => todo.ownerId === CURRENT_USER_ID);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const sortedTodos = [...todos].sort((left, right) => {
    if (left.done !== right.done) return Number(left.done) - Number(right.done);
    return (left.dueDate ?? '9999-12-31').localeCompare(right.dueDate ?? '9999-12-31');
  });

  return (
    <View className="w-full gap-3">
      {sortedTodos.map((todo) => {
        const due = todo.dueDate ? formatDueDate(todo.dueDate, todo.done) : null;

        return (
          <Card key={todo.id} size="flush" className="rounded-xl">
            <CardContent size="compact" className="flex-row items-center gap-3">
              <TodoCheckbox
                checked={todo.done}
                onChange={() => toggleTodo(todo.id)}
              />
              <View className="min-w-0 flex-1 gap-0.5">
                <Text
                  variant={todo.done ? 'completedTodo' : 'todoTitle'}
                  numberOfLines={1}
                  style={todo.done ? { textDecorationLine: 'line-through' } : undefined}>
                  {todo.title}
                </Text>
                {due ? (
                  <Text variant={due.overdue ? 'captionEmphasis' : 'caption'} className={due.overdue ? 'text-destructive' : undefined}>
                    {due.label}
                  </Text>
                ) : null}
              </View>
              <Badge variant="secondary">
                <Text variant="caption">{todo.privacy}</Text>
              </Badge>
            </CardContent>
          </Card>
        );
      })}
      {sortedTodos.length === 0 ? (
        <Text variant="secondary">No to-dos yet.</Text>
      ) : null}
    </View>
  );
}
