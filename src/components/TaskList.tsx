"use client";

import type { Task, TaskUpdate } from "@/lib/types";
import { TaskItem } from "./TaskItem";

type Props = {
  tasks: Task[];
  loading: boolean;
  onToggle: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: TaskUpdate) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReminderPicked?: () => void;
};

export function TaskList({
  tasks,
  loading,
  onToggle,
  onUpdate,
  onDelete,
  onReminderPicked,
}: Props) {
  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-[var(--muted)]">Loading…</p>
    );
  }

  if (tasks.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-[var(--muted)]">
        No tasks yet. Add one above — or paste a whole list.
      </p>
    );
  }

  const active = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  return (
    <div className="space-y-6">
      <ul className="space-y-2">
        {active.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onReminderPicked={onReminderPicked}
          />
        ))}
      </ul>

      {done.length > 0 && (
        <div>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Completed
          </h2>
          <ul className="space-y-2">
            {done.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggle}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onReminderPicked={onReminderPicked}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
