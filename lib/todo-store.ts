import { create } from "zustand";
import { addDays, toCalendarDateKey } from '@/lib/calendar-dates';
import { createMockId } from '@/lib/mock-id';
import { CURRENT_USER_ID } from '@/lib/mock-user';

export type TodoPrivacy = "dogs"| "homies" | "private" | "public" | "titleOnly";

export type Todo = {
  id: string;
  ownerId: string;
  dueDate?: string;
  title: string;
  done: boolean;
  privacy: TodoPrivacy;
};

type TodoStore = {
  todos: Todo[];
  addTodo: (input: { title: string; privacy?: TodoPrivacy; dueDate?: string }) => boolean;
  toggleTodo: (id: string) => void;
  setPrivacy: (id: string, privacy: TodoPrivacy) => void;
};

export const useTodoStore = create<TodoStore>((set) => ({
  todos: [
    {
      id: "sample-1",
      ownerId: CURRENT_USER_ID,
      dueDate: toCalendarDateKey(new Date()),
      title: "Submit TP report",
      done: false,
      privacy: "private",
    },
    {
      id: "sample-2",
      ownerId: CURRENT_USER_ID,
      dueDate: toCalendarDateKey(addDays(new Date(), 1)),
      title: "Finish algorithms notes",
      done: true,
      privacy: "private",
    },
    {
      id: "sample-3",
      ownerId: CURRENT_USER_ID,
      title: "Review lecture notes",
      done: false,
      privacy: "titleOnly",
    },
  ],

  addTodo: ({ title, privacy = "private", dueDate }) => {
    const cleanTitle = title.trim();
    if (!cleanTitle || cleanTitle.length > 120) return false;
    set((state) => ({
      todos: [
        ...state.todos,
        {
          id: createMockId('todo'),
          ownerId: CURRENT_USER_ID,
          ...(dueDate ? { dueDate } : {}),
          title: cleanTitle,
          done: false,
          privacy,
        },
      ],
    }));
    return true;
  },

  toggleTodo: (id) =>
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo,
      ),
    })),

  setPrivacy: (id, privacy) =>
    set((state) => ({
      todos: state.todos.map((todo) =>
        todo.id === id ? { ...todo, privacy } : todo,
      ),
    })),
}));
