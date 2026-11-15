import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMochi } from "@/lib/mochi/store";
import { useTimer } from "@/lib/mochi/timer";
import { isAllClear } from "@/lib/mochi/selectors";
import { cn } from "@/lib/utils";

export type MascotPose = "normal" | "focus" | "celebrate" | "sleep";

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

export function MochiCat({ pose, size = 44, className }: { pose: MascotPose; size?: number; className?: string }) {
  const sleeping = pose === "sleep";
  return (
    <motion.div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      animate={
        pose === "celebrate"
          ? { y: [0, -10, 0, -6, 0], rotate: [0, -6, 6, -3, 0] }
          : { y: 0, rotate: 0 }
      }
      transition={{ duration: 0.9, ease: "easeOut" }}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} className={cn(!sleeping && "animate-breathe")} aria-hidden>
        {/* body */}
        {sleeping ? (
          <>
            <ellipse cx="32" cy="44" rx="24" ry="14" className="fill-card stroke-foreground" strokeWidth="2.2" />
            <path d="M52 46 q8 -2 4 -10" className="fill-none stroke-foreground" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <path
            d="M14 26 L12 10 L24 18 Q32 15 40 18 L52 10 L50 26 Q56 34 54 44 Q50 56 32 56 Q14 56 10 44 Q8 34 14 26 Z"
            className="fill-card stroke-foreground"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {/* inner ears */}
        {!sleeping && (
          <>
            <path d="M16 22 L15 14 L21 18 Z" className="fill-blush" />
            <path d="M48 22 L49 14 L43 18 Z" className="fill-blush" />
          </>
        )}
        {sleeping && (
          <>
            <path d="M14 36 L13 28 L20 33 Z" className="fill-card stroke-foreground" strokeWidth="2" strokeLinejoin="round" />
            <path d="M30 32 L32 25 L37 32 Z" className="fill-card stroke-foreground" strokeWidth="2" strokeLinejoin="round" />
          </>
        )}
        {/* cheeks */}
        <ellipse cx={sleeping ? 16 : 19} cy={sleeping ? 46 : 41} rx="4" ry="2.6" className="fill-blush" />
        <ellipse cx={sleeping ? 34 : 45} cy={sleeping ? 46 : 41} rx="4" ry="2.6" className="fill-blush" />
        {/* eyes */}
        {pose === "normal" && (
          <>
            <circle cx="24" cy="35" r="2.6" className="fill-foreground" />
            <circle cx="40" cy="35" r="2.6" className="fill-foreground" />
            <circle cx="25" cy="34" r="0.9" className="fill-card" />
            <circle cx="41" cy="34" r="0.9" className="fill-card" />
          </>
        )}
        {pose === "celebrate" && (
          <>
            <path d="M20 36 q4 -6 8 0" className="fill-none stroke-foreground" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M36 36 q4 -6 8 0" className="fill-none stroke-foreground" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {pose === "focus" && (
          <>
            <circle cx="24" cy="35" r="1.9" className="fill-foreground" />
            <circle cx="40" cy="35" r="1.9" className="fill-foreground" />
            <circle cx="24" cy="35" r="6" className="fill-none stroke-foreground" strokeWidth="1.6" />
            <circle cx="40" cy="35" r="6" className="fill-none stroke-foreground" strokeWidth="1.6" />
            <path d="M30 35 h4" className="stroke-foreground" strokeWidth="1.6" />
          </>
        )}
        {sleeping && (
          <>
            <path d="M18 42 q3 2 6 0" className="fill-none stroke-foreground" strokeWidth="2" strokeLinecap="round" />
            <path d="M28 42 q3 2 6 0" className="fill-none stroke-foreground" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {/* mouth */}
        {!sleeping &&
          (pose === "celebrate" ? (
            <path d="M28 41 q4 6 8 0 z" className="fill-blush-foreground" />
          ) : (
            <path d="M28 41 q2 2 4 0 q2 2 4 0" className="fill-none stroke-foreground" strokeWidth="1.8" strokeLinecap="round" />
          ))}
        {/* tea cup when focusing */}
        {pose === "focus" && (
          <g>
            <path d="M40 48 h13 v4 q0 5 -6.5 5 q-6.5 0 -6.5 -5 z" className="fill-matcha stroke-foreground" strokeWidth="1.6" />
            <path d="M53 49.5 q4 0 3 3 q-1 2 -3 1.5" className="fill-none stroke-foreground" strokeWidth="1.5" />
            <path d="M44 45 q1 -2 0 -3.5 M48 45 q1 -2 0 -3.5" className="fill-none stroke-muted-foreground" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}
      </svg>
      <AnimatePresence>
        {sleeping && (
          <motion.span
            key="zzz"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute -right-2 -top-1 rounded-full bg-lavender px-1.5 py-0.5 font-display text-[9px] font-bold leading-none text-lavender-foreground shadow-soft"
          >
            <span className="inline-block animate-zzz">Zzz</span>
          </motion.span>
        )}
        {pose === "celebrate" && (
          <motion.span
            key="sparkle"
            initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
            animate={{ opacity: 1, scale: 1.1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.4 }}
            className="absolute -right-2 -top-2 text-sm"
          >
            ✨
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
