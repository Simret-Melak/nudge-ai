"use client";

import type { InAppReminder } from "@/hooks/useReminders";

type Props = {
  reminders: InAppReminder[];
  onDismiss: (id: string) => void;
};

/** Shown when browser notifications are blocked or unavailable. */
export function InAppReminders({ reminders, onDismiss }: Props) {
  if (reminders.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-2 p-4 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80">
      {reminders.map((r) => (
        <div
          key={r.id}
          className="rounded-xl border border-[var(--border)] bg-white p-3 shadow-lg"
          role="alert"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
            Reminder
          </p>
          <p className="mt-1 text-sm text-[var(--foreground)]">{r.title}</p>
          <button
            type="button"
            onClick={() => onDismiss(r.id)}
            className="mt-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}
