/**
 * Data layer for Nudge tasks.
 *
 * Today this uses localStorage so the app works with zero setup.
 * The async function signatures mirror what a Supabase (or other) backend
 * would look like — swap the implementations later without rewriting the UI.
 */

import type { NewTaskInput, Task, TaskUpdate } from "./types";

const STORAGE_KEY = "nudge-tasks";
export const TASKS_CHANGED_EVENT = "nudge-tasks-changed";

function readAll(): Task[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

function writeAll(tasks: Task[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
}

function createId(): string {
  return crypto.randomUUID();
}

/** Fetch every task. */
export async function getTasks(): Promise<Task[]> {
  return readAll();
}

/** Create a new task and persist it. */
export async function addTask(input: NewTaskInput): Promise<Task> {
  const now = new Date().toISOString();
  const task: Task = {
    id: createId(),
    title: input.title.trim(),
    completed: false,
    priority: input.priority ?? "Medium",
    dueDate: input.dueDate ?? null,
    reminderOffset: input.reminderOffset ?? null,
    reminderSent: false,
    createdAt: now,
    updatedAt: now,
  };

  const tasks = readAll();
  tasks.unshift(task);
  writeAll(tasks);
  return task;
}

/** Create many tasks at once (e.g. from a pasted list). */
export async function addTasks(inputs: NewTaskInput[]): Promise<Task[]> {
  const created: Task[] = [];
  for (const input of inputs) {
    if (!input.title.trim()) continue;
    created.push(await addTask(input));
  }
  return created;
}

/** Update fields on an existing task. */
export async function updateTask(id: string, updates: TaskUpdate): Promise<Task | null> {
  const tasks = readAll();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated: Task = {
    ...tasks[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  tasks[index] = updated;
  writeAll(tasks);
  return updated;
}

/** Toggle completed on/off. */
export async function toggleComplete(id: string): Promise<Task | null> {
  const tasks = readAll();
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;
  return updateTask(id, { completed: !task.completed });
}

/** Permanently remove a task. */
export async function deleteTask(id: string): Promise<boolean> {
  const tasks = readAll();
  const next = tasks.filter((t) => t.id !== id);
  if (next.length === tasks.length) return false;
  writeAll(next);
  return true;
}

/**
 * Replace the entire store (useful for tests or a future sync from Supabase).
 * Prefer add/update/delete for normal UI operations.
 */
export async function replaceAllTasks(tasks: Task[]): Promise<void> {
  writeAll(tasks);
}
