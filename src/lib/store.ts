import type {
  NewTaskInput,
  Task,
  TaskUpdate,
  Priority,
  ReminderOffset,
} from "./types";

import { createClient } from "@/lib/supabase/client";

export const TASKS_CHANGED_EVENT = "nudge-tasks-changed";

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  due_date: string | null;
  reminder_offset: ReminderOffset | null;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
};

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed,
    priority: row.priority,
    dueDate: row.due_date,
    reminderOffset: row.reminder_offset,
    reminderSent: row.reminder_sent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
  }
}

function toInsert(input: NewTaskInput) {
  return {
    title: input.title.trim(),
    priority: input.priority ?? "Medium",
    due_date: input.dueDate ?? null,
    reminder_offset: input.reminderOffset ?? null,
  };
}

/** Fetch the current user's tasks. */
export async function getTasks(): Promise<Task[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map(toTask);
}

/** Create a new task. */
export async function addTask(
  input: NewTaskInput
): Promise<Task> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tasks")
    .insert(toInsert(input))
    .select()
    .single();

  if (error) throw new Error(error.message);

  notifyChange();

  return toTask(data);
}

/** Create multiple tasks. */
export async function addTasks(
  inputs: NewTaskInput[]
): Promise<Task[]> {
  const supabase = createClient();

  const rows = inputs
    .filter((input) => input.title.trim())
    .map(toInsert);

  if (!rows.length) return [];

  const { data, error } = await supabase
    .from("tasks")
    .insert(rows)
    .select();

  if (error) throw new Error(error.message);

  notifyChange();

  return (data ?? []).map(toTask);
}

/** Update an existing task. */
export async function updateTask(
  id: string,
  updates: TaskUpdate
): Promise<Task | null> {
  const supabase = createClient();

  const fields: Record<string, unknown> = {};

  if (updates.title !== undefined)
    fields.title = updates.title.trim();

  if (updates.completed !== undefined)
    fields.completed = updates.completed;

  if (updates.priority !== undefined)
    fields.priority = updates.priority;

  if (updates.dueDate !== undefined)
    fields.due_date = updates.dueDate;

  if (updates.reminderOffset !== undefined)
    fields.reminder_offset = updates.reminderOffset;

  if (updates.reminderSent !== undefined)
    fields.reminder_sent = updates.reminderSent;

  const { data, error } = await supabase
    .from("tasks")
    .update(fields)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) return null;

  notifyChange();

  return toTask(data);
}

/** Toggle task completion. */
export async function toggleComplete(
  id: string
): Promise<Task | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tasks")
    .select("completed")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (!data) return null;

  return updateTask(id, {
    completed: !data.completed,
  });
}

/** Delete a task. */
export async function deleteTask(
  id: string
): Promise<boolean> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);

  const deleted = Boolean(data?.length);

  if (deleted) notifyChange();

  return deleted;
}

/** Prevent duplicate reminder claims across devices. */
export async function claimReminder(
  id: string
): Promise<boolean> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("tasks")
    .update({ reminder_sent: true })
    .eq("id", id)
    .eq("reminder_sent", false)
    .eq("completed", false)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (data) notifyChange();

  return Boolean(data);
}
