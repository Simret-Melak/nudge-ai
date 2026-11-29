"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { REMINDER_OPTIONS } from "@/lib/reminders";
import type { Priority, ReminderOffset, Task, TaskUpdate } from "@/lib/types";

type Props = {
  task: Task;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: TaskUpdate) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReminderPicked?: () => void;
};

const PRIORITIES: Priority[] = ["High", "Medium", "Low"];

export function TaskItem({
  task,
  onToggle,
  onUpdate,
  onDelete,
  onReminderPicked,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  async function saveEdit() {
    const next = draft.trim();
    if (!next) return;
    if (next !== task.title) {
      await onUpdate(task.id, { title: next });
    }
    setEditing(false);
  }

  async function handleReminderChange(value: string) {
    if (value === "") {
      await onUpdate(task.id, { reminderOffset: null, reminderSent: false });
      return;
    }
    onReminderPicked?.();
    await onUpdate(task.id, {
      reminderOffset: value as ReminderOffset,
      reminderSent: false, // allow a new one-shot if they change the schedule
    });
  }

  return (
    <li
      className={`group flex items-start gap-3 rounded-xl border border-[var(--border)] bg-white px-3 py-3 transition ${
        task.completed ? "opacity-60" : ""
      }`}
    >
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => void onToggle(task.id)}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-[var(--border)] accent-[var(--accent)]"
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      />

      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => void saveEdit()}
            onKeyDown={(e) => {
              if (e.key === "Enter") void saveEdit();
              if (e.key === "Escape") {
                setDraft(task.title);
                setEditing(false);
              }
            }}
            className="w-full rounded-md border border-[var(--accent)] px-2 py-1 text-sm outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraft(task.title);
              setEditing(true);
            }}
            className={`w-full text-left text-sm sm:text-base ${
              task.completed ? "line-through text-[var(--muted)]" : "text-[var(--foreground)]"
            }`}
          >
            {task.title}
          </button>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select
            value={task.priority}
            onChange={(e) =>
              void onUpdate(task.id, { priority: e.target.value as Priority })
            }
            className={`rounded-md border border-[var(--border)] px-2 py-0.5 text-xs ${priorityColor(
              task.priority
            )}`}
            aria-label="Priority"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {task.dueDate && (
            <>
              <span className="text-xs text-[var(--muted)]">
                Due {format(parseISO(task.dueDate), "MMM d, h:mm a")}
              </span>
              <select
                value={task.reminderOffset ?? ""}
                onChange={(e) => void handleReminderChange(e.target.value)}
                className="rounded-md border border-[var(--border)] bg-white px-2 py-0.5 text-xs text-[var(--foreground)]"
                aria-label="Reminder"
                disabled={task.completed}
              >
                <option value="">No reminder</option>
                {REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                    {task.reminderSent && task.reminderOffset === opt.value
                      ? " (sent)"
                      : ""}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => void onDelete(task.id)}
        className="shrink-0 rounded-md px-2 py-1 text-xs text-[var(--muted)] opacity-70 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
        aria-label="Delete task"
      >
        Delete
      </button>
    </li>
  );
}

function priorityColor(priority: Priority): string {
  switch (priority) {
    case "High":
      return "bg-rose-50 text-rose-700";
    case "Medium":
      return "bg-amber-50 text-amber-800";
    case "Low":
      return "bg-slate-50 text-slate-600";
  }
}
