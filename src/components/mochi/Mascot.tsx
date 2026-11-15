import { useEffect, useState } from "react";
import { useMochi } from "@/lib/mochi/store";
import { useTimer } from "@/lib/mochi/timer";
import { isAllClear } from "@/lib/mochi/selectors";
import { MochiCat, type MascotPose } from "./MochiCat";

export { MochiCat, type MascotPose };


const COPY: Record<MascotPose, string> = {
  normal: "Hi! I'm Mochi. Let's take it one cozy step at a time 🐾",
  focus: "Focus mode on. I brought tea 🍵",
  celebrate: "You did it! ✨",
  sleep: "All clear—time for iced matcha! 🍵 Zzz",
};

export function useMascotPose(): { pose: MascotPose; copy: string } {
  const celebrateAt = useMochi((s) => s.celebrateAt);
  const allClear = useMochi((s) => isAllClear(s.tasks));
  const running = useTimer((s) => s.running && s.mode === "focus");
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (!celebrateAt) return;
    setCelebrating(true);
    const t = setTimeout(() => setCelebrating(false), 1800);
    return () => clearTimeout(t);
  }, [celebrateAt]);

  const pose: MascotPose = celebrating ? "celebrate" : running ? "focus" : allClear ? "sleep" : "normal";
  return { pose, copy: COPY[pose] };
}

