import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMochi } from "@/lib/mochi/store";
import { STATUS_META } from "@/lib/mochi/constants";
import { toISODate, todayISO } from "@/lib/mochi/dates";
import type { Task } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";

export function CalendarView({ tasks }: { tasks: Task[] }) {
  const [mode, setMode] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState(() => new Date());
  const [over, setOver] = useState<string | null>(null);
  const openTask = useMochi((s) => s.openTask);
  const updateTask = useMochi((s) => s.updateTask);
  const today = todayISO();

  const days = useMemo(() => {
    const start = mode === "month" ? startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }) : startOfWeek(cursor, { weekStartsOn: 1 });
    const end = mode === "month" ? endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }) : endOfWeek(cursor, { weekStartsOn: 1 });
    const out: Date[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
    return out;
  }, [cursor, mode]);

  const byDate = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of tasks) if (t.dueDate) m.set(t.dueDate, [...(m.get(t.dueDate) ?? []), t]);
    return m;
  }, [tasks]);
  const unscheduled = tasks.filter((t) => !t.dueDate && t.status !== "done");

  const step = (n: number) => setCursor((c) => (mode === "month" ? addMonths(c, n) : addWeeks(c, n)));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-lg font-bold">
          {mode === "month"
            ? format(cursor, "MMMM yyyy")
            : `${format(days[0]!, "MMM d")} – ${format(days[days.length - 1]!, "MMM d")}`}
        </h3>
        <div className="ml-auto flex items-center gap-1">
          <div className="mr-2 flex rounded-full bg-muted p-1">
            {(["month", "week"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "squish rounded-full px-3 py-1 text-xs font-bold capitalize",
                  mode === m ? "bg-card shadow-soft" : "text-muted-foreground",
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <Button variant="soft" size="icon-sm" onClick={() => step(-1)} aria-label="Previous">
            <ChevronLeft />
          </Button>
          <Button variant="soft" size="sm" onClick={() => setCursor(new Date())}>
            Today
          </Button>
          <Button variant="soft" size="icon-sm" onClick={() => step(1)} aria-label="Next">
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center font-display text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <motion.div
        key={`${mode}-${toISODate(days[0]!)}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-7 gap-1.5"
      >
        {days.map((d) => {
          const iso = toISODate(d);
          const list = byDate.get(iso) ?? [];
          const isToday = iso === today;
          const faded = mode === "month" && !isSameMonth(d, cursor);
          return (
            <div
              key={iso}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(iso);
              }}
              onDragLeave={() => setOver((o) => (o === iso ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const id = e.dataTransfer.getData("text/task-id");
                if (id) updateTask(id, { dueDate: iso });
              }}
              className={cn(
                "flex flex-col gap-1 rounded-2xl border bg-card p-1.5 transition-colors",
                mode === "month" ? "min-h-24" : "min-h-72",
                faded && "opacity-50",
                isToday && "border-primary ring-2 ring-ring",
                over === iso && "bg-accent",
              )}
            >
              <div className={cn("self-end px-1 text-xs font-bold", isToday ? "rounded-full bg-primary px-1.5 text-primary-foreground" : "text-muted-foreground")}>
                {format(d, "d")}
              </div>
              {list.slice(0, mode === "month" ? 3 : 12).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/task-id", t.id)}
                  onClick={() => openTask(t.id)}
                  className={cn(
                    "squish truncate rounded-full px-2 py-0.5 text-left text-[11px] font-semibold",
                    STATUS_META[t.status].pill,
                    t.status === "done" && "line-through opacity-70",
                  )}
                  title={t.title}
                >
                  {t.emoji ?? STATUS_META[t.status].emoji} {t.title}
                </button>
              ))}
              {mode === "month" && list.length > 3 && (
                <span className="px-1 text-[10px] font-bold text-muted-foreground">+{list.length - 3} more</span>
              )}
            </div>
          );
        })}
      </motion.div>

      {unscheduled.length > 0 && (
        <div className="rounded-2xl border border-dashed p-3">
          <div className="mb-2 text-xs font-bold text-muted-foreground">
            ☁️ No date yet — drag onto a day to schedule
          </div>
          <div className="flex flex-wrap gap-1.5">
            {unscheduled.map((t) => (
              <button
                key={t.id}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/task-id", t.id)}
                onClick={() => openTask(t.id)}
                className={cn("squish rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_META[t.status].pill)}
              >
                {t.emoji ?? STATUS_META[t.status].emoji} {t.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
