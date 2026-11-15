import confetti from "canvas-confetti";
import { toast } from "sonner";
import { useMochi } from "./store";
import { playChime } from "./sound";
import { ALL_CLEAR_COPY, CELEBRATE_COPY } from "./constants";
import { isAllClear } from "./selectors";
import type { TaskStatus } from "./types";

const PASTELS = ["#FFD6E0", "#D8E8D5", "#E6E0F8", "#FFF3B0", "#FFC2D4", "#BFE3C0"];

export function burst(origin?: { x: number; y: number }) {
  void confetti({
    particleCount: 70,
    spread: 75,
    startVelocity: 32,
    gravity: 0.9,
    scalar: 0.9,
    ticks: 160,
    colors: PASTELS,
    shapes: ["circle", "square"],
    origin: origin ?? { x: 0.5, y: 0.4 },
    disableForReducedMotion: true,
  });
}

function originFrom(el?: HTMLElement | null) {
  if (!el || typeof window === "undefined") return undefined;
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight };
}

/** Changes a task's status and celebrates when it becomes done. */
export function setTaskStatus(id: string, status: TaskStatus, el?: HTMLElement | null) {
  const s = useMochi.getState();
  const before = s.tasks.find((t) => t.id === id);
  if (!before || before.status === status) return;
  s.setStatus(id, status);
  if (status !== "done") return;

  const after = useMochi.getState();
  if (after.settings.soundOn) playChime();
  burst(originFrom(el));
  after.celebrate();
  if (isAllClear(after.tasks)) toast(ALL_CLEAR_COPY);
  else toast(CELEBRATE_COPY[Math.floor(Math.random() * CELEBRATE_COPY.length)]);
}

export function toggleTaskDone(id: string, el?: HTMLElement | null) {
  const t = useMochi.getState().tasks.find((x) => x.id === id);
  if (!t) return;
  setTaskStatus(id, t.status === "done" ? "todo" : "done", el);
}
