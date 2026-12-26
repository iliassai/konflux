import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TodoCheckbox } from '@/components/todo-checkbox';
import { Text } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { ProposalChoiceChip } from '@/components/plans/proposal-choice-chip';
import { modalBackdropVariants, modalSurfaceVariants } from '@/components/ui/modal-surfaces';
import { toCalendarDateKey } from '@/lib/calendar-dates';
import { useDeleteTodoMutation, useTodosQuery, useUpdateTodoMutation } from '@/lib/todo-queries';
import { useApiAuth } from '@/lib/api-auth-context';
import type { TodoItem, TodoVisibility } from '@/lib/todos-api';
import { clerkPublishableKey } from '@/components/auth/clerk-provider';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';

const visibilityOptions: { value: TodoVisibility; label: string }[] = [
  { value: 'hidden', label: 'Private' },
  { value: 'titleOnly', label: 'Title only' },
  { value: 'public', label: 'Groups' },
];

function formatDueDate(dueDate: string, done: boolean) {
  const [year, month, day] = dueDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const today = toCalendarDateKey(new Date());
  if (dueDate === today) return { label: 'Due today', overdue: false };
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  }).format(date);
  const overdue = !done && dueDate < today;
  return { label: overdue ? `Overdue · ${formattedDate}` : `Due ${formattedDate}`, overdue };
}

function TodoEditor({ todo, onClose }: { todo: TodoItem; onClose: () => void }) {
  const update = useUpdateTodoMutation();
  const [title, setTitle] = useState(todo.title);
  const [dueDate, setDueDate] = useState(todo.dueDate ?? '');
  const [visibility, setVisibility] = useState(todo.visibility);
  const cleanDueDate = dueDate.trim();
  const dueDateValid = !cleanDueDate || /^\d{4}-\d{2}-\d{2}$/.test(cleanDueDate) &&
    !Number.isNaN(Date.parse(`${cleanDueDate}T00:00:00`)) &&
    new Date(`${cleanDueDate}T00:00:00`).toISOString().slice(0, 10) === cleanDueDate;

  const save = async () => {
    try {
      await update.mutateAsync({
        id: todo.id,
        title: title.trim(),
        dueDate: cleanDueDate || null,
        visibility,
        isCompleted: todo.isCompleted ?? false,
      });
      onClose();
    } catch {
      // Keep the draft open so the user can retry.
    }
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View className={modalBackdropVariants({ alignment: 'center', strength: 'default' })}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close edit to-do"
            onPress={onClose}
            className="absolute inset-0"
          />
          <Pressable
            onPress={(event) => event.stopPropagation()}
            className={modalSurfaceVariants({ variant: 'formDialog' })}>
            <ScrollView
              style={{ flexShrink: 1 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerClassName="gap-4 px-5 py-5">
              <Text variant="dialogTitle">Edit to-do</Text>
              <TextField
                accessibilityLabel="To-do title"
                value={title}
                onChangeText={setTitle}
                maxLength={200}
              />
              <View className="gap-2">
                <Text variant="sectionLabel">DUE DATE · OPTIONAL</Text>
                <TextField
                  accessibilityLabel="Due date"
                  value={dueDate}
                  onChangeText={setDueDate}
                  placeholder="YYYY-MM-DD"
                  maxLength={10}
                  keyboardType="numbers-and-punctuation"
                />
                {!dueDateValid ? (
                  <Text variant="captionEmphasis">Enter a valid date in YYYY-MM-DD format.</Text>
                ) : null}
              </View>
              <View className="gap-2">
                <Text variant="sectionLabel">VISIBILITY</Text>
                <View className="flex-row flex-wrap gap-2">
                  {visibilityOptions.map((option) => (
                    <ProposalChoiceChip
                      key={option.value}
                      label={option.label}
                      selected={visibility === option.value}
                      onPress={() => setVisibility(option.value)}
                    />
                  ))}
                </View>
              </View>
              {update.error ? <Text variant="captionEmphasis">{update.error.message}</Text> : null}
              <View className="flex-row gap-3">
                <Button variant="outline" className="flex-1" onPress={onClose}>
                  <Text>Cancel</Text>
                </Button>
                <Button
                  className="flex-1"
                  disabled={!title.trim() || !dueDateValid || update.isPending}
                  onPress={() => void save()}>
                  <Text>{update.isPending ? 'Saving…' : 'Save'}</Text>
                </Button>
              </View>
            </ScrollView>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function TodoList() {
  const auth = useApiAuth();
  const query = useTodosQuery();
  const update = useUpdateTodoMutation();
  const remove = useDeleteTodoMutation();
  const [editing, setEditing] = useState<TodoItem | null>(null);
  const todos = [...(query.data ?? [])].filter((todo) => todo.isOwner).sort((left, right) => {
    const leftDone = left.isCompleted ?? false;
    const rightDone = right.isCompleted ?? false;
    if (leftDone !== rightDone) return Number(leftDone) - Number(rightDone);
    return (left.dueDate ?? '9999-12-31').localeCompare(right.dueDate ?? '9999-12-31');
  });

  if (query.data === undefined) {
    if (!clerkPublishableKey) return <Text variant="secondary">Add the Clerk publishable key to sync your to-dos.</Text>;
    if (auth?.isLoaded && !auth.userId) return <Text variant="secondary">Sign in to sync your to-dos.</Text>;
    if (!auth?.isLoaded) return <Text variant="secondary">Loading account…</Text>;
    if (query.isLoading) return <Text variant="secondary">Loading to-dos…</Text>;
    return <View className="gap-2"><Text variant="secondary">{query.error instanceof Error ? query.error.message : 'Could not load to-dos.'}</Text><Button variant="outline" size="sm" onPress={() => void query.refetch()}><Text>Retry</Text></Button></View>;
  }

  return (
    <View className="w-full gap-3">
      {query.error ? <Text variant="captionEmphasis">Could not refresh to-dos. Showing saved results.</Text> : null}
      {update.error || remove.error ? <Text variant="captionEmphasis">{(update.error ?? remove.error)?.message}</Text> : null}
      {todos.map((todo) => {
        const isDone = todo.isCompleted ?? false;
        const due = todo.dueDate ? formatDueDate(todo.dueDate, isDone) : null;
        return (
          <Card key={todo.id} size="flush" className="rounded-xl">
            <CardContent size="compact" className="flex-row items-center gap-3">
              <TodoCheckbox
                checked={isDone}
                onChange={() => update.mutate({ id: todo.id, title: todo.title, dueDate: todo.dueDate, visibility: todo.visibility, isCompleted: !isDone })}
              />
              <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${todo.title}`} onPress={() => setEditing(todo)} className="min-w-0 flex-1 gap-0.5">
                <Text variant={isDone ? 'completedTodo' : 'todoTitle'} numberOfLines={1} style={isDone ? { textDecorationLine: 'line-through' } : undefined}>{todo.title}</Text>
                {due ? <Text variant={due.overdue ? 'captionEmphasis' : 'caption'} className={due.overdue ? 'text-destructive' : undefined}>{due.label}</Text> : null}
              </Pressable>
              <Badge variant="secondary"><Text variant="caption">{todo.visibility === 'hidden' ? 'Private' : todo.visibility === 'titleOnly' ? 'Title only' : 'Groups'}</Text></Badge>
              <Button variant="destructiveGhost" size="icon" accessibilityLabel={`Delete ${todo.title}`} disabled={remove.isPending} onPress={() => Alert.alert('Delete to-do?', todo.title, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => remove.mutate(todo.id) }])}><Text>×</Text></Button>
            </CardContent>
          </Card>
        );
      })}
      {todos.length === 0 ? <Text variant="secondary">No to-dos yet.</Text> : null}
      {editing ? <TodoEditor key={editing.id} todo={editing} onClose={() => setEditing(null)} /> : null}
    </View>
  );
}
