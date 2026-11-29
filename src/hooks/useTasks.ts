"use client";

import { useCallback, useEffect, useState } from "react";
import * as store from "@/lib/store";
import type { NewTaskInput, SortMode, Task, TaskUpdate } from "@/lib/types";
import { sortTasks } from "@/lib/sort";

export function useTasks(sortMode: SortMode = "deadline") {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await store.getTasks();
    setTasks(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener(store.TASKS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(store.TASKS_CHANGED_EVENT, onChange);
  }, [refresh]);

  const add = useCallback(
    async (input: NewTaskInput) => {
      await store.addTask(input);
      await refresh();
    },
    [refresh]
  );

  const addMany = useCallback(
    async (inputs: NewTaskInput[]) => {
      await store.addTasks(inputs);
      await refresh();
    },
    [refresh]
  );

  const update = useCallback(
    async (id: string, updates: TaskUpdate) => {
      await store.updateTask(id, updates);
      await refresh();
    },
    [refresh]
  );

  const toggle = useCallback(
    async (id: string) => {
      await store.toggleComplete(id);
      await refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await store.deleteTask(id);
      await refresh();
    },
    [refresh]
  );

  const sorted = sortTasks(tasks, sortMode);

  return {
    tasks: sorted,
    rawTasks: tasks,
    loading,
    refresh,
    add,
    addMany,
    update,
    toggle,
    remove,
  };
}
