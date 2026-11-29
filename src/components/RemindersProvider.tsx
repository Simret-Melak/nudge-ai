"use client";

import { useCallback, useEffect, useState } from "react";
import { useReminders } from "@/hooks/useReminders";
import * as store from "@/lib/store";
import type { Task } from "@/lib/types";
import { InAppReminders } from "./InAppReminders";

/**
 * Runs the reminder ticker on every page (List + Calendar)
 * so notifications still fire while you're looking at the calendar.
 */
export function RemindersProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  const refresh = useCallback(async () => {
    setTasks(await store.getTasks());
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener(store.TASKS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(store.TASKS_CHANGED_EVENT, onChange);
  }, [refresh]);

  const { inApp, dismissInApp } = useReminders(tasks, refresh);

  return (
    <>
      {children}
      <InAppReminders reminders={inApp} onDismiss={dismissInApp} />
    </>
  );
}
