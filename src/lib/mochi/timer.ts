import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TimerMode = "focus" | "break";
export const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60 * 1000,
  break: 5 * 60 * 1000,
};

export const clampMinutes = (n: number) => Math.min(120, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)));

interface TimerState {
  durations: Record<TimerMode, number>;
  setDuration: (m: TimerMode, minutes: number) => void;
  mode: TimerMode;
  running: boolean;
  endAt: number | null;
  remainingMs: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setMode: (m: TimerMode) => void;
  tick: () => boolean; // returns true when the interval just finished
}

export const useTimer = create<TimerState>()(persist((set, get) => ({
  durations: { ...TIMER_DURATIONS },
  setDuration: (m, minutes) =>
    set((s) => {
      const durations = { ...s.durations, [m]: clampMinutes(minutes) * 60000 };
      const resetNow = s.mode === m && !s.running;
      return { durations, ...(resetNow ? { remainingMs: durations[m], endAt: null } : {}) };
    }),
  mode: "focus",
  running: false,
  endAt: null,
  remainingMs: TIMER_DURATIONS.focus,
  start: () => set((s) => ({ running: true, endAt: Date.now() + s.remainingMs })),
  pause: () =>
    set((s) => ({
      running: false,
      endAt: null,
      remainingMs: s.endAt ? Math.max(0, s.endAt - Date.now()) : s.remainingMs,
    })),
  reset: () => set((s) => ({ running: false, endAt: null, remainingMs: s.durations[s.mode] })),
  setMode: (mode) => set((s) => ({ mode, running: false, endAt: null, remainingMs: s.durations[mode] })),
  tick: () => {
    const { endAt, running, mode, durations } = get();
    if (!running || !endAt) return false;
    const remaining = endAt - Date.now();
    if (remaining <= 0) {
      const next: TimerMode = mode === "focus" ? "break" : "focus";
      set({ mode: next, running: false, endAt: null, remainingMs: durations[next] });
      return true;
    }
    set({ remainingMs: remaining });
    return false;
  },
}), {
  name: "mochi-timer",
  partialize: (s) => ({ durations: s.durations }),
  merge: (persisted, current) => {
    const d = (persisted as { durations?: Record<TimerMode, number> })?.durations;
    return d ? { ...current, durations: d, remainingMs: d[current.mode] } : current;
  },
}));

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
