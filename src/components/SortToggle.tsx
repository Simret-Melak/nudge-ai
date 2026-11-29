"use client";

import type { SortMode } from "@/lib/types";

type Props = {
  value: SortMode;
  onChange: (mode: SortMode) => void;
};

export function SortToggle({ value, onChange }: Props) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        Sort
      </span>
      <div
        className="inline-flex rounded-lg bg-[var(--surface)] p-0.5"
        role="group"
        aria-label="Sort tasks"
      >
        <button
          type="button"
          onClick={() => onChange("deadline")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
            value === "deadline"
              ? "bg-white text-[var(--foreground)] shadow-sm"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
        >
          By deadline
        </button>
        <button
          type="button"
          onClick={() => onChange("priority")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
            value === "priority"
              ? "bg-white text-[var(--foreground)] shadow-sm"
              : "text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
        >
          By priority
        </button>
      </div>
    </div>
  );
}
