import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TodoCheckbox } from '@/components/todo-checkbox';
import { Text } from '@/components/ui/text';
import { useTodoStore } from '@/lib/todo-store';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { View } from 'react-native';

export function TodoList({ date }: { date: Date }) {
  const todos = useTodoStore((state) => state.todos);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const dayTodos = todos.filter((todo) => todo.date === toCalendarDateKey(date));

  return (
    <View className="w-full gap-3">
      {dayTodos.map((todo) => (
        <Card key={todo.id} size="flush" className="rounded-xl">
          <CardContent size="compact" className="flex-row items-center gap-3">
            <TodoCheckbox
              checked={todo.done}
              onChange={() => toggleTodo(todo.id)}
            />
            <Text
              variant={todo.done ? 'completedTodo' : 'todoTitle'}
              className="flex-1">
              {todo.title}
            </Text>
            <Badge variant="secondary">
              <Text className="text-xs">{todo.privacy}</Text>
            </Badge>
          </CardContent>
        </Card>
      ))}
      {dayTodos.length === 0 ? (
        <Text variant="secondary">No to-dos on this day.</Text>
      ) : null}
    </View>
  );
}
