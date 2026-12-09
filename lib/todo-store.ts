import { create } from "zustand";
import { addDays, toCalendarDateKey } from '@/lib/calendar-dates';

export type TodoPrivacy = "dogs"| "homies" | "private" | "public" | "titleOnly";

export type Todo = {
  id: string;
  dueDate?: string;
  title: string;
  done: boolean;
  privacy: TodoPrivacy;
};

type TodoStore = {
  todos: Todo[];
  addTodo: (title: string, privacy?: TodoPrivacy, dueDate?: string) => void;
  toggleTodo: (id: string) => void;
  setPrivacy: (id: string, privacy: TodoPrivacy) => void;
};

export const useTodoStore = create<TodoStore>((set) => ({
  todos: [
    {
      id: "sample-1",
      dueDate: toCalendarDateKey(new Date()),
      title: "Submit TP report",
      done: false,
      privacy: "private",
    },
    {
      id: "sample-2",
      dueDate: toCalendarDateKey(addDays(new Date(), 1)),
      title: "Finish algorithms notes",
      done: true,
      privacy: "private",
    },
    {
      id: "sample-3",
      title: "Review lecture notes",
      done: false,
      privacy: "titleOnly",
    },
  ],

  addTodo: (title, privacy = "private", dueDate) =>
    set((state) => ({
      todos: [
        ...state.todos,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          ...(dueDate ? { dueDate } : {}),
          title,
          done: false,
          privacy,
        },
      ],
    })),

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
