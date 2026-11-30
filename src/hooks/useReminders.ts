"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getDueReminders } from "@/lib/reminders";
import * as store from "@/lib/store";
import type { Task } from "@/lib/types";

export type InAppReminder = {
  id: string;
  title: string;
};

/**
 * Checks every minute for reminders that are due and not yet sent.
 * Fires exactly one browser Notification per task (or an in-app banner
 * if notifications are blocked). Marks reminderSent so it never fires twice.
 */
export function useReminders(tasks: Task[], onMarked?: () => void) {
  const [inApp, setInApp] = useState<InAppReminder[]>([]);
  const firingRef = useRef(false);

  const checkAndFire = useCallback(async () => {
    if (firingRef.current) return;
    firingRef.current = true;

    try {
      // Re-read from storage so we don't act on a stale snapshot
      const latest = await store.getTasks();
      const due = getDueReminders(latest);

      for (const task of due) {
        // Mark sent FIRST so a slow notification never double-fires
        const claimed = await store.claimReminder(task.id);
        if (!claimed) continue;

        const canNotify =
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted";

        if (canNotify) {
          new Notification("Nudge", {
            body: task.title,
            tag: `nudge-${task.id}`,
          });
        } else {
          setInApp((prev) => {
            if (prev.some((r) => r.id === task.id)) return prev;
            return [...prev, { id: task.id, title: task.title }];
          });
        }
      }

      if (due.length > 0) {
        onMarked?.();
      }
    } catch (error) {
      console.error("Reminder check failed:", error);
    } finally {
      firingRef.current = false;
    }
  }, [tasks, onMarked]);

  useEffect(() => {
    void checkAndFire();
    const id = window.setInterval(() => {
      void checkAndFire();
    }, 60_000);
    return () => window.clearInterval(id);
  }, [checkAndFire]);

  const dismissInApp = useCallback((id: string) => {
    setInApp((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return {
    inApp,
    dismissInApp,
  };
}
