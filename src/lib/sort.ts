import type { Priority, SortMode, Task } from "./types";

const PRIORITY_RANK: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

/**
 * Sort tasks for the list view.
 * Completed tasks always sink to the bottom (preserving relative order among themselves).
 */
export function sortTasks(tasks: Task[], mode: SortMode): Task[] {
  const active = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  const compareActive = (a: Task, b: Task): number => {
    if (mode === "priority") {
      const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (byPriority !== 0) return byPriority;
      // Same priority: sooner due first, undated last
      return compareByDeadline(a, b);
    }

    // By deadline: soonest due first, no due date last, then by priority
    const byDeadline = compareByDeadline(a, b);
    if (byDeadline !== 0) return byDeadline;
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  };

  return [...active.sort(compareActive), ...done.sort(compareActive)];
}

function compareByDeadline(a: Task, b: Task): number {
  if (a.dueDate && b.dueDate) {
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  }
  if (a.dueDate && !b.dueDate) return -1;
  if (!a.dueDate && b.dueDate) return 1;
  return 0;
}
