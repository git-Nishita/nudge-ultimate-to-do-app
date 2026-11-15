import type { Selection, SmartViewId, Task } from "./types";
import { todayISO } from "./dates";

/** Today's Focus: due today (or overdue and unfinished) or pinned to today. */
export function isTodayTask(t: Task, now: Date = new Date()): boolean {
  const today = todayISO(now);
  if (t.isPinnedToday) return true;
  if (!t.dueDate) return false;
  if (t.dueDate === today) return true;
  return t.dueDate < today && t.status !== "done";
}

/** Upcoming: due after today. */
export function isUpcomingTask(t: Task, now: Date = new Date()): boolean {
  return !!t.dueDate && t.dueDate > todayISO(now);
}

/** Inbox: not yet organized into a page. */
export const isInboxTask = (t: Task) => t.pageId === null;

export function filterSmartView(tasks: Task[], view: SmartViewId, now: Date = new Date()): Task[] {
  switch (view) {
    case "today":
      return tasks.filter((t) => isTodayTask(t, now));
    case "inbox":
      return tasks.filter(isInboxTask);
    case "upcoming":
      return tasks
        .filter((t) => isUpcomingTask(t, now))
        .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : a.dueDate! > b.dueDate! ? 1 : 0));
    case "all":
      return tasks;
  }
}

export function tasksForSelection(tasks: Task[], sel: Selection, now: Date = new Date()): Task[] {
  if (sel.kind === "page") return tasks.filter((t) => t.pageId === sel.id);
  return filterSmartView(tasks, sel.id, now);
}

/** Sidebar badge: number of unfinished tasks in a view. */
export function openCount(tasks: Task[], view: SmartViewId, now: Date = new Date()): number {
  return filterSmartView(tasks, view, now).filter((t) => t.status !== "done").length;
}

export function subtaskProgress(t: Task): { done: number; total: number; pct: number } {
  const total = t.subtasks.length;
  const done = t.subtasks.filter((s) => s.completed).length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

/** Free-text search across title, tags and notes (case-insensitive). */
export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase().replace(/^#/, "");
  if (!q) return tasks;
  return tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      t.notes.toLowerCase().includes(q),
  );
}

/** Today's Focus has tasks and every one of them is done. */
export function isAllClear(tasks: Task[], now: Date = new Date()): boolean {
  const today = filterSmartView(tasks, "today", now);
  return today.length > 0 && today.every((t) => t.status === "done");
}
