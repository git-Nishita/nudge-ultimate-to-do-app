import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ENERGY_META, EMOJI_CHOICES, PRIORITY_META, STATUS_META, tagColor } from "@/lib/mochi/constants";
import { friendlyDue, isOverdue } from "@/lib/mochi/dates";
import type { Energy, Priority, TaskStatus } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";

export function Pill({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold leading-none whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const StatusPill = ({ status }: { status: TaskStatus }) => (
  <Pill className={STATUS_META[status].pill}>
    {STATUS_META[status].emoji} {STATUS_META[status].label}
  </Pill>
);

export const PriorityPill = ({ priority }: { priority: Priority }) => (
  <Pill className={PRIORITY_META[priority].pill}>
    {priority === "high" ? "🔥" : priority === "medium" ? "🌼" : "🍃"} {PRIORITY_META[priority].label}
  </Pill>
);

export const EnergyPill = ({ energy }: { energy: Energy }) => (
  <Pill className="bg-muted text-muted-foreground">
    {ENERGY_META[energy].emoji} {ENERGY_META[energy].label}
  </Pill>
);

export function DueBadge({ date, done }: { date: string; done?: boolean }) {
  const overdue = !done && isOverdue(date);
  return (
    <Pill className={overdue ? "bg-blush text-blush-foreground" : "bg-sky text-sky-foreground"}>
      📅 {friendlyDue(date)}
    </Pill>
  );
}

export const TagPill = ({ tag, onRemove }: { tag: string; onRemove?: () => void }) => (
  <Pill className={tagColor(tag)}>
    #{tag}
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        className="-mr-1 ml-0.5 rounded-full px-1 opacity-70 hover:opacity-100"
        aria-label={`Remove tag ${tag}`}
      >
        ×
      </button>
    )}
  </Pill>
);

export function TaskCheck({
  done,
  onToggle,
  size = "md",
}: {
  done: boolean;
  onToggle: (el: HTMLElement) => void;
  size?: "sm" | "md";
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.8 }}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(e.currentTarget);
      }}
      aria-label={done ? "Mark as not done" : "Mark as done"}
      aria-pressed={done}
      className={cn(
        "grid shrink-0 cursor-pointer place-items-center rounded-full border-2 transition-colors",
        size === "md" ? "size-5" : "size-4",
        done
          ? "border-matcha-foreground bg-matcha text-matcha-foreground"
          : "border-border bg-card hover:border-primary hover:bg-blush",
      )}
    >
      {done && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
          <Check className={size === "md" ? "size-3" : "size-2.5"} strokeWidth={3.5} />
        </motion.span>
      )}
    </motion.button>
  );
}

export function EmojiPicker({
  value,
  onChange,
  children,
  align = "start",
}: {
  value?: string | undefined;
  onChange: (e: string) => void;
  children: ReactNode;
  align?: "start" | "center" | "end";
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align={align} className="w-[19rem] p-3">
        <div className="mb-2 font-display text-xs font-bold text-muted-foreground">Pick a cute icon</div>
        <div className="grid grid-cols-8 gap-1">
          {EMOJI_CHOICES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => {
                onChange(e);
                setOpen(false);
              }}
              className={cn(
                "squish grid size-8 place-items-center rounded-lg text-lg hover:bg-accent",
                value === e && "bg-blush",
              )}
            >
              {e}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-md border bg-card px-1.5 py-0.5 font-sans text-[10px] font-semibold text-muted-foreground shadow-soft">
      {children}
    </kbd>
  );
}
