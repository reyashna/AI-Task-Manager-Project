import { useCallback, useEffect, useState } from "react";

export type Task = {
  id: string;
  title: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  due?: string;
  done: boolean;
  createdAt: number;
};

export const CATEGORIES = ["Work", "Meetings", "Admin", "Personal", "Deep Work"] as const;

const KEY = "atlas-tasks";

const SEED: Task[] = [
  {
    id: "seed-1",
    title: "Draft Q3 budget update for finance review",
    category: "Work",
    priority: "High",
    done: false,
    createdAt: Date.now() - 6000,
  },
  {
    id: "seed-2",
    title: "Summarise Monday leadership sync notes",
    category: "Meetings",
    priority: "Medium",
    done: false,
    createdAt: Date.now() - 5000,
  },
  {
    id: "seed-3",
    title: "Reply to vendor contract email",
    category: "Admin",
    priority: "High",
    done: true,
    createdAt: Date.now() - 4000,
  },
];

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      setTasks(raw ? (JSON.parse(raw) as Task[]) : SEED);
    } catch {
      setTasks(SEED);
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((next: Task[]) => {
    setTasks(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const addTask = useCallback(
    (task: Omit<Task, "id" | "done" | "createdAt">) => {
      persist([
        ...tasks,
        { ...task, id: crypto.randomUUID(), done: false, createdAt: Date.now() },
      ]);
    },
    [tasks, persist],
  );

  const toggleTask = useCallback(
    (id: string) => persist(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))),
    [tasks, persist],
  );

  const removeTask = useCallback(
    (id: string) => persist(tasks.filter((t) => t.id !== id)),
    [tasks, persist],
  );

  return { tasks, hydrated, addTask, toggleTask, removeTask };
}
