import { create } from "zustand";

export type TimerMode = "focus" | "break";
export const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60 * 1000,
  break: 5 * 60 * 1000,
};

interface TimerState {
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

export const useTimer = create<TimerState>()((set, get) => ({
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
  reset: () => set((s) => ({ running: false, endAt: null, remainingMs: TIMER_DURATIONS[s.mode] })),
  setMode: (mode) => set({ mode, running: false, endAt: null, remainingMs: TIMER_DURATIONS[mode] }),
  tick: () => {
    const { endAt, running, mode } = get();
    if (!running || !endAt) return false;
    const remaining = endAt - Date.now();
    if (remaining <= 0) {
      const next: TimerMode = mode === "focus" ? "break" : "focus";
      set({ mode: next, running: false, endAt: null, remainingMs: TIMER_DURATIONS[next] });
      return true;
    }
    set({ remainingMs: remaining });
    return false;
  },
}));

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
