import { useEffect } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, Settings2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatClock, useTimer } from "@/lib/mochi/timer";
import { useMochi } from "@/lib/mochi/store";
import { playCelebration } from "@/lib/mochi/sound";
import { burst } from "@/lib/mochi/effects";
import { cn } from "@/lib/utils";

export function PomodoroTimer({ compact = false }: { compact?: boolean }) {
  const { mode, running, remainingMs, start, pause, reset, setMode, tick, durations, setDuration } = useTimer();
  const soundOn = useMochi((s) => s.settings.soundOn);

  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => {
      const finished = tick();
      if (finished) {
        if (soundOn) playCelebration();
        burst({ x: 0.12, y: 0.85 });
        toast(mode === "focus" ? "Focus done! Time for a tea break 🍵" : "Break's over — you've got this 🌸");
      }
    }, 250);
    return () => clearInterval(iv);
  }, [running, tick, soundOn, mode]);

  const pct = 1 - remainingMs / durations[mode];

  if (compact) {
    return (
      <Button
        variant={running ? "kawaii" : "soft"}
        size="icon"
        onClick={running ? pause : start}
        aria-label={running ? "Pause timer" : "Start focus timer"}
        title={formatClock(remainingMs)}
      >
        {running ? <Pause /> : <Play />}
      </Button>
    );
  }

  return (
    <div className="rounded-2xl border bg-card p-3 shadow-soft">
      <div className="mb-2 flex gap-1 rounded-full bg-muted p-1">
        {(["focus", "break"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "squish flex-1 rounded-full px-2 py-1 text-[11px] font-bold",
              mode === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground",
            )}
          >
            {m === "focus" ? `🌸 Focus ${durations.focus / 60000}` : `🍵 Tea ${durations.break / 60000}`}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative grid size-14 shrink-0 place-items-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15.5" className="fill-none stroke-muted" strokeWidth="3.5" />
            <motion.circle
              cx="18"
              cy="18"
              r="15.5"
              className={cn("fill-none", mode === "focus" ? "stroke-primary" : "stroke-matcha-foreground")}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={97.4}
              animate={{ strokeDashoffset: 97.4 * (1 - pct) }}
              transition={{ duration: 0.3 }}
            />
          </svg>
          <span className="text-lg">{mode === "focus" ? "🫖" : "🍵"}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-2xl font-bold tabular-nums leading-none">{formatClock(remainingMs)}</div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {running ? (mode === "focus" ? "Deep breath, deep work" : "Sip slowly ☁️") : "Ready when you are"}
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex gap-1.5">
        <Button variant={running ? "soft" : "kawaii"} size="sm" className="flex-1" onClick={running ? pause : start}>
          {running ? <Pause /> : <Play />} {running ? "Pause" : "Start"}
        </Button>
        <Button variant="soft" size="icon-sm" className="h-8 w-8" onClick={reset} aria-label="Reset timer">
          <RotateCcw />
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="soft" size="icon-sm" className="h-8 w-8" aria-label="Customize timer">
              <Settings2 />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 space-y-2 rounded-2xl">
            <div className="font-display text-sm font-bold">Timer lengths (minutes)</div>
            {(["focus", "break"] as const).map((m) => (
              <label key={m} className="flex items-center justify-between gap-2 text-xs">
                {m === "focus" ? "🌸 Focus" : "🍵 Tea break"}
                <Input
                  type="number"
                  min={1}
                  max={120}
                  aria-label={m === "focus" ? "Focus minutes" : "Break minutes"}
                  className="h-8 w-20"
                  value={durations[m] / 60000}
                  onChange={(e) => setDuration(m, Number(e.target.value))}
                />
              </label>
            ))}
            <div className="flex flex-wrap gap-1 pt-1">
              {([[25, 5], [50, 10], [15, 3]] as const).map(([f, b]) => (
                <Button key={f} size="sm" variant="soft" className="h-7 px-2 text-[11px]" onClick={() => { setDuration("focus", f); setDuration("break", b); }}>
                  {f}/{b}
                </Button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
