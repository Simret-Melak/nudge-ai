"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import * as store from "@/lib/store";
import type { Task } from "@/lib/types";

export function CalendarView() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [month, setMonth] = useState<Date | null>(null);
  const [selected, setSelected] = useState<Date | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  // Initialize "now" on the client so prerender doesn't bake in a wall-clock time
  useEffect(() => {
    const now = new Date();
    setToday(now);
    setMonth(startOfMonth(now));
    setSelected(now);
  }, []);

  useEffect(() => {
    const load = async () => setTasks(await store.getTasks());
    void load();
    const onChange = () => void load();
    window.addEventListener(store.TASKS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(store.TASKS_CHANGED_EVENT, onChange);
  }, []);

  const days = useMemo(() => {
    if (!month) return [];
    const start = startOfWeek(startOfMonth(month));
    const end = endOfWeek(endOfMonth(month));
    return eachDayOfInterval({ start, end });
  }, [month]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue; // undated tasks stay off the calendar
      const key = format(parseISO(task.dueDate), "yyyy-MM-dd");
      const list = map.get(key) ?? [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [tasks]);

  if (!month || !selected || !today) {
    return (
      <p className="py-8 text-center text-sm text-[var(--muted)]">Loading calendar…</p>
    );
  }

  const selectedKey = format(selected, "yyyy-MM-dd");
  const dayTasks = tasksByDay.get(selectedKey) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => (m ? subMonths(m, 1) : m))}
          className="rounded-lg px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
          aria-label="Previous month"
        >
          ←
        </button>
        <h2 className="text-base font-semibold text-[var(--foreground)]">
          {format(month, "MMMM yyyy")}
        </h2>
        <button
          type="button"
          onClick={() => setMonth((m) => (m ? addMonths(m, 1) : m))}
          className="rounded-lg px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[var(--muted)]">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const count = tasksByDay.get(key)?.length ?? 0;
          const inMonth = isSameMonth(day, month);
          const isSelected = isSameDay(day, selected);
          const isToday = isSameDay(day, today);

          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(day)}
              className={`flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition ${
                isSelected
                  ? "bg-[var(--accent)] text-white"
                  : inMonth
                    ? "bg-white text-[var(--foreground)] hover:bg-[var(--surface)]"
                    : "text-[var(--muted)] opacity-40"
              } ${isToday && !isSelected ? "ring-1 ring-[var(--accent)]" : ""}`}
            >
              <span>{format(day, "d")}</span>
              {count > 0 && (
                <span
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                    isSelected ? "bg-white" : "bg-[var(--accent)]"
                  }`}
                  aria-label={`${count} tasks`}
                />
              )}
            </button>
          );
        })}
      </div>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-[var(--foreground)]">
          {format(selected, "EEEE, MMM d")}
        </h3>
        {dayTasks.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No tasks due this day.</p>
        ) : (
          <ul className="space-y-2">
            {dayTasks.map((task) => (
              <li
                key={task.id}
                className={`rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm ${
                  task.completed ? "line-through opacity-60" : ""
                }`}
              >
                <span className="font-medium">{task.title}</span>
                <span className="mt-0.5 block text-xs text-[var(--muted)]">
                  {task.priority}
                  {task.dueDate
                    ? ` · ${format(parseISO(task.dueDate), "h:mm a")}`
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
