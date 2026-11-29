import { subDays, subHours, subMinutes } from "date-fns";
import type { ReminderOffset, Task } from "./types";

/** Compute the exact Date when a task's one reminder should fire. */
export function getReminderAt(task: Task): Date | null {
  if (!task.dueDate || !task.reminderOffset) return null;

  const due = new Date(task.dueDate);
  switch (task.reminderOffset) {
    case "at_due":
      return due;
    case "15min":
      return subMinutes(due, 15);
    case "1hour":
      return subHours(due, 1);
    case "1day":
      return subDays(due, 1);
  }
}

/**
 * Tasks whose reminder time has arrived (or passed),
 * that are not completed, and have never been notified.
 */
export function getDueReminders(tasks: Task[], now = new Date()): Task[] {
  return tasks.filter((task) => {
    if (task.completed || task.reminderSent) return false;
    const at = getReminderAt(task);
    if (!at) return false;
    return at.getTime() <= now.getTime();
  });
}

export const REMINDER_OPTIONS: { value: ReminderOffset; label: string }[] = [
  { value: "at_due", label: "At due time" },
  { value: "15min", label: "15 min before" },
  { value: "1hour", label: "1 hour before" },
  { value: "1day", label: "1 day before" },
];
