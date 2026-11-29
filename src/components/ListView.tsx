"use client";

import { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import {
  getNotificationPermission,
  requestNotificationPermission,
} from "@/lib/notifications";
import type { SortMode } from "@/lib/types";
import { AddTaskInput } from "./AddTaskInput";
import { SortToggle } from "./SortToggle";
import { TaskList } from "./TaskList";

export function ListView() {
  const [sortMode, setSortMode] = useState<SortMode>("deadline");
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >("default");
  const { tasks, loading, addMany, update, toggle, remove } = useTasks(sortMode);

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  return (
    <div className="space-y-5">
      <AddTaskInput onAdd={addMany} />
      <SortToggle value={sortMode} onChange={setSortMode} />

      {permission === "denied" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Browser notifications are blocked. Reminders will show inside the app
          instead.
        </p>
      )}

      <TaskList
        tasks={tasks}
        loading={loading}
        onToggle={toggle}
        onUpdate={update}
        onDelete={remove}
        onReminderPicked={() => {
          void requestNotificationPermission().then(setPermission);
        }}
      />
    </div>
  );
}
