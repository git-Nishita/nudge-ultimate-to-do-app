import { useEffect, useRef, useState } from "react";
import { CalendarDays, CornerDownLeft, Plus } from "lucide-react";
import { parseISO } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useMochi } from "@/lib/mochi/store";
import { ENERGY_META, ENERGY_ORDER, PRIORITY_META, PRIORITY_ORDER } from "@/lib/mochi/constants";
import { friendlyDue, plusDaysISO, toISODate, todayISO } from "@/lib/mochi/dates";
import type { Energy, Priority, Selection } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { Kbd } from "./bits";

function defaultsFor(sel: Selection): { pageId: string | null; dueDate: string | null } {
  if (sel.kind === "page") return { pageId: sel.id, dueDate: null };
  if (sel.id === "today") return { pageId: null, dueDate: todayISO() };
  if (sel.id === "upcoming") return { pageId: null, dueDate: plusDaysISO(1) };
  return { pageId: null, dueDate: null };
}

const chip =
  "squish inline-flex h-7 items-center gap-1 rounded-full border bg-card px-2.5 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-foreground";

export function QuickAddBar() {
  const selection = useMochi((s) => s.selection);
  const addTask = useMochi((s) => s.addTask);
  const focusAt = useMochi((s) => s.quickAddFocusAt);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState<string | null>(() => defaultsFor(selection).dueDate);
  const [priority, setPriority] = useState<Priority>("medium");
  const [energy, setEnergy] = useState<Energy>("medium");
  const [dueOpen, setDueOpen] = useState(false);

  const selKey = `${selection.kind}:${selection.id}`;
  useEffect(() => {
    setDue(defaultsFor(selection).dueDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selKey]);

  useEffect(() => {
    if (focusAt) inputRef.current?.focus();
  }, [focusAt]);

  const submit = () => {
    const t = title.trim();
    if (!t) return;
    addTask({ title: t, pageId: defaultsFor(selection).pageId, dueDate: due, priority, energyLevel: energy });
    setTitle("");
  };

  const cycle = <T,>(order: T[], v: T) => order[(order.indexOf(v) + 1) % order.length]!;

  return (
    <div className="rounded-2xl border bg-card p-2 shadow-soft transition-shadow focus-within:shadow-pop focus-within:ring-2 focus-within:ring-ring">
      <div className="flex items-center gap-2 px-1.5">
        <Plus className="size-4 text-primary" />
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") e.currentTarget.blur();
          }}
          placeholder="Add a cozy little task… (Enter to save)"
          aria-label="New task title"
          className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <span className="hidden items-center gap-1 text-[11px] text-muted-foreground md:flex">
          <Kbd>Ctrl N</Kbd>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 px-1 pt-1">
        <Popover open={dueOpen} onOpenChange={setDueOpen}>
          <PopoverTrigger asChild>
            <button type="button" className={cn(chip, due && "border-transparent bg-sky text-sky-foreground")}>
              <CalendarDays className="size-3.5" /> {due ? friendlyDue(due) : "Due date"}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-2">
            <div className="flex flex-wrap gap-1 p-1">
              {[
                ["Today", todayISO()],
                ["Tomorrow", plusDaysISO(1)],
                ["Next week", plusDaysISO(7)],
              ].map(([label, iso]) => (
                <button
                  key={label}
                  type="button"
                  className={chip}
                  onClick={() => {
                    setDue(iso ?? null);
                    setDueOpen(false);
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className={chip}
                onClick={() => {
                  setDue(null);
                  setDueOpen(false);
                }}
              >
                No date
              </button>
            </div>
            <Calendar
              mode="single"
              selected={due ? parseISO(due) : undefined}
              onSelect={(d) => {
                setDue(d ? toISODate(d) : null);
                setDueOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        <button
          type="button"
          className={cn(chip, "border-transparent", PRIORITY_META[priority].pill)}
          onClick={() => setPriority(cycle(PRIORITY_ORDER, priority))}
          title="Click to change priority"
        >
          {priority === "high" ? "🔥" : priority === "medium" ? "🌼" : "🍃"} {PRIORITY_META[priority].label}
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => setEnergy(cycle(ENERGY_ORDER, energy))}
          title="Click to change energy level"
        >
          {ENERGY_META[energy].emoji} {ENERGY_META[energy].label} energy
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!title.trim()}
          className="squish ml-auto inline-flex h-7 items-center gap-1 rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground disabled:opacity-40"
        >
          Add <CornerDownLeft className="size-3" />
        </button>
      </div>
    </div>
  );
}
