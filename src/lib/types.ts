/** Shared task types — used by the UI and the data layer. */

export type Priority = "High" | "Medium" | "Low";

/** When to fire the single reminder relative to the due date. */
export type ReminderOffset = "at_due" | "15min" | "1hour" | "1day";

export type SortMode = "deadline" | "priority";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  /** ISO date string, or null if no due date. */
  dueDate: string | null;
  reminderOffset: ReminderOffset | null;
  /** Once true, this task never fires another reminder. */
  reminderSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NewTaskInput = {
  title: string;
  priority?: Priority;
  dueDate?: string | null;
  reminderOffset?: ReminderOffset | null;
};

export type TaskUpdate = Partial<
  Pick<
    Task,
    "title" | "completed" | "priority" | "dueDate" | "reminderOffset" | "reminderSent"
  >
>;
