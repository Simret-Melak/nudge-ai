"use client";

import { useState } from "react";
import type { NewTaskInput } from "@/lib/types";

type SuggestedTask = NewTaskInput & {
  title: string;
  needsReview: boolean;
  reviewNote: string | null;
};

type ParseResponse = {
  tasks: SuggestedTask[];
  source: "gemini" | "local";
  warning?: string;
};

type Props = {
  onAdd: (inputs: NewTaskInput[]) => Promise<void>;
};

export function AddTaskInput({ onAdd }: Props) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParseResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const text = value.trim();
    if (!text || busy) return;

    setBusy(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          now: new Date().toISOString(),
          timezone:
            Intl.DateTimeFormat().resolvedOptions().timeZone
            || "UTC",
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to organize tasks.");
      }

      const data = await response.json() as ParseResponse;

      if (!Array.isArray(data.tasks) ||
          data.tasks.length === 0) {
        throw new Error("No tasks found.");
      }

      setResult(data);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveTasks() {
    if (!result || busy) return;

    setBusy(true);
    setError(null);

    try {
      await onAdd(
        result.tasks.map(task => ({
          title: task.title,
          dueDate: task.dueDate,
          priority: task.priority,
          reminderOffset: task.reminderOffset,
        }))
      );

      setValue("");
      setResult(null);

    } catch {
      setError("Failed to save tasks.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full"
      >
        <label
          htmlFor="task-input"
          className="sr-only"
        >
          Add a task
        </label>

        <textarea
          id="task-input"
          rows={3}
          maxLength={4000}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setResult(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Describe your tasks naturally..."
          className="w-full resize-none rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-base text-[var(--foreground)] placeholder:text-[var(--muted)] shadow-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          disabled={busy}
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-xs text-[var(--muted)]">
            Enter to organize · Shift+Enter for a new line
          </p>

          <button
            type="submit"
            disabled={busy || !value.trim()}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
          >
            {busy ? "AI is organizing..." : "Organize with AI"}
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {result && (
        <section className="space-y-3 rounded-xl borderborder-[var(--border)] bg-white p-4">
          <div>
            <h2 className="text-sm font-semibold">
              Review AI Suggestions
            </h2>

            <p className="text-xs text-[var(--muted)]">
              Organized by{" "}
              {result.source === "gemini"
                ? "Google Gemini AI"
                : "Local Fallback"}
            </p>
          </div>

          {result.warning && (
            <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">
              {result.warning}
            </p>
          )}

          <ul className="space-y-2">
            {result.tasks.map((task, index) => (
              <li
                key={index}
                className="rounded-lg bg-[var(--background)] p-3"
              >
                <p className="text-sm font-medium">
                  {task.title}
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {task.priority} priority
                  {" · "}                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleString()
                    : "No deadline"}
                </p>

                {task.reminderOffset && (
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Reminder: {task.reminderOffset}
                  </p>
                )}

                {task.needsReview && (
                  <p className="mt-1 text-xs text-amber-800">
                    Review:{" "}
                    {task.reviewNote ||
                      "Please confirm task details."}
                  </p>
                )}
              </li>
            ))}
          </ul>

          <p className="text-xs text-[var(--muted)]">
            Check dates before saving. To correct a
            suggestion, edit your input and organize again.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void saveTasks()}
              disabled={busy}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              {busy ? "Saving..." : "Save Tasks"}
            </button>

            <button
              type="button"
              onClick={() => setResult(null)}
              disabled={busy}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
