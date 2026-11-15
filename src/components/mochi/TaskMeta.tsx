import { ListChecks, Star } from "lucide-react";
import { useMochi } from "@/lib/mochi/store";
import { subtaskProgress } from "@/lib/mochi/selectors";
import type { Task } from "@/lib/mochi/types";
import { DueBadge, EnergyPill, Pill, PriorityPill, TagPill } from "./bits";

export function TaskMeta({ task, showPage }: { task: Task; showPage?: boolean }) {
  const page = useMochi((s) => (task.pageId ? s.pages.find((p) => p.id === task.pageId) : undefined));
  const prog = subtaskProgress(task);
  return (
    <div className="flex flex-wrap items-center gap-1">
      <PriorityPill priority={task.priority} />
      {task.dueDate && <DueBadge date={task.dueDate} done={task.status === "done"} />}
      <EnergyPill energy={task.energyLevel} />
      {prog.total > 0 && (
        <Pill className="bg-muted text-muted-foreground">
          <ListChecks className="size-3" /> {prog.done}/{prog.total}
        </Pill>
      )}
      {task.tags.map((t) => (
        <TagPill key={t} tag={t} />
      ))}
      {showPage && (
        <Pill className="border bg-card text-muted-foreground">
          {page ? `${page.emojiIcon} ${page.title}` : "📥 Inbox"}
        </Pill>
      )}
      {task.isPinnedToday && (
        <Star className="size-3.5 fill-butter-foreground text-butter-foreground" aria-label="Pinned to Today" />
      )}
    </div>
  );
}

export function ProgressBar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-muted ${className ?? ""}`}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-blush-foreground to-primary transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
