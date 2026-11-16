import { beforeEach, describe, expect, it } from "vitest";
import { filterSmartView, isAllClear, openCount, subtaskProgress } from "@/lib/mochi/selectors";
import { applyStatus, useMochi } from "@/lib/mochi/store";
import { TIMER_DURATIONS } from "@/lib/mochi/timer";
import { toggleCheckLine, parseBlocks } from "@/lib/mochi/markdown";
import { parseBackup } from "@/lib/mochi/schema";
import type { Task } from "@/lib/mochi/types";

const NOW = new Date(2026, 10, 15, 12, 0, 0); // Nov 15 2026
const t = (over: Partial<Task>): Task => ({
  id: Math.random().toString(36),
  pageId: "p1",
  title: "x",
  status: "todo",
  priority: "medium",
  dueDate: null,
  energyLevel: "medium",
  tags: [],
  subtasks: [],
  notes: "",
  isPinnedToday: false,
  createdAt: NOW.toISOString(),
  completedAt: null,
  ...over,
});

describe("smart views", () => {
  it("Today's Focus includes tasks due today", () => {
    const due = t({ dueDate: "2026-11-15" });
    expect(filterSmartView([due], "today", NOW)).toEqual([due]);
  });
  it("Today's Focus includes pinned tasks with no date", () => {
    const pinned = t({ isPinnedToday: true });
    expect(filterSmartView([pinned], "today", NOW)).toEqual([pinned]);
  });
  it("Today's Focus excludes tasks due tomorrow", () => {
    expect(filterSmartView([t({ dueDate: "2026-11-16" })], "today", NOW)).toHaveLength(0);
  });
  it("Upcoming holds only tasks due after today", () => {
    const today = t({ dueDate: "2026-11-15" });
    const later = t({ dueDate: "2026-11-20" });
    expect(filterSmartView([today, later], "upcoming", NOW)).toEqual([later]);
  });
  it("Inbox holds only tasks not assigned to a page", () => {
    const loose = t({ pageId: null });
    expect(filterSmartView([loose, t({})], "inbox", NOW)).toEqual([loose]);
  });
  it("sidebar badge counts only unfinished tasks", () => {
    const tasks = [t({ pageId: null }), t({ pageId: null, status: "done" })];
    expect(openCount(tasks, "inbox", NOW)).toBe(1);
  });
  it("all clear only when every Today task is done", () => {
    expect(isAllClear([t({ dueDate: "2026-11-15", status: "done" })], NOW)).toBe(true);
    expect(isAllClear([t({ dueDate: "2026-11-15" })], NOW)).toBe(false);
    expect(isAllClear([], NOW)).toBe(false);
  });
});

describe("task rules", () => {
  it("marking done stamps completedAt and undoing clears it", () => {
    const done = applyStatus(t({}), "done", NOW);
    expect(done.completedAt).toBe(NOW.toISOString());
    expect(applyStatus(done, "todo", NOW).completedAt).toBeNull();
  });
  it("subtask progress reports 3 / 5", () => {
    const subtasks = [true, true, true, false, false].map((c, i) => ({ id: String(i), text: "s", completed: c }));
    expect(subtaskProgress(t({ subtasks }))).toEqual({ done: 3, total: 5, pct: 60 });
  });
  it("timer is 25 min focus and 5 min tea break", () => {
    expect(TIMER_DURATIONS.focus).toBe(25 * 60 * 1000);
    expect(TIMER_DURATIONS.break).toBe(5 * 60 * 1000);
  });
});

describe("workspace store", () => {
  beforeEach(() => useMochi.getState().resetToSample());
  it("starts with the three sample pages", () => {
    expect(useMochi.getState().pages.map((p) => p.title)).toEqual([
      "Personal Routines",
      "Study & Deep Work",
      "Wishlist & Errands",
    ]);
  });
  it("deleting a page moves its tasks to the Inbox", () => {
    const s = useMochi.getState();
    const before = s.tasks.filter((x) => x.pageId === "page_study").length;
    s.deletePage("page_study");
    const after = useMochi.getState();
    expect(after.tasks.filter((x) => x.pageId === "page_study")).toHaveLength(0);
    expect(after.tasks.length).toBe(s.tasks.length);
    expect(before).toBeGreaterThan(0);
  });
});

describe("notes & backup", () => {
  it("clicking a checklist item flips only that line", () => {
    expect(toggleCheckLine("a\n[ ] milk\n[x] tea", 1)).toBe("a\n[x] milk\n[x] tea");
    expect(parseBlocks("[] empty")[0]).toMatchObject({ type: "check", checked: false });
  });
  it("rejects a file that isn't a NUDGE backup", () => {
    expect(() => parseBackup('{"hello":1}')).toThrow();
  });
  it("rejects a backup whose music link isn't a Spotify playlist/album/track path", () => {
    const bad = JSON.stringify({ pages: [], tasks: [], settings: { spotifyUri: "../../evil?x=1" } });
    expect(() => parseBackup(bad)).toThrow();
    const good = JSON.stringify({ pages: [], tasks: [], settings: { spotifyUri: "album/4aawyAB9vmqN3uQ7FjRGTy", calloutOpen: { p1: true } } });
    expect(parseBackup(good).settings.spotifyUri).toBe("album/4aawyAB9vmqN3uQ7FjRGTy");
    expect(parseBackup(good).settings.calloutOpen).toEqual({ p1: true });
  });
});

import { clampMinutes, useTimer as useTimerCustom } from "@/lib/mochi/timer";
describe("custom pomodoro", () => {
  it("clamps minutes to 1..120", () => {
    expect(clampMinutes(0)).toBe(1);
    expect(clampMinutes(500)).toBe(120);
  });
  it("custom focus length sets the clock when idle", () => {
    useTimerCustom.getState().setMode("focus");
    useTimerCustom.getState().setDuration("focus", 40);
    expect(useTimerCustom.getState().remainingMs).toBe(40 * 60000);
  });
});
