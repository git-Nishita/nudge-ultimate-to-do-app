import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMochi } from "@/lib/mochi/store";
import { STATUS_META, STATUS_ORDER } from "@/lib/mochi/constants";
import { setTaskStatus, toggleTaskDone } from "@/lib/mochi/effects";
import { subtaskProgress } from "@/lib/mochi/selectors";
import type { Task, TaskStatus } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { DueBadge, PriorityPill, TagPill, TaskCheck } from "./bits";
import { ProgressBar } from "./TaskMeta";

export function KanbanView({ tasks }: { tasks: Task[] }) {
  const [over, setOver] = useState<TaskStatus | null>(null);
  return (
    <div className="grid grid-cols-3 gap-4">
      {STATUS_ORDER.map((s) => {
        const col = tasks.filter((t) => t.status === s);
        const meta = STATUS_META[s];
        return (
          <div
            key={s}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(s);
            }}
            onDragLeave={() => setOver((o) => (o === s ? null : o))}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/task-id");
              setOver(null);
              if (id) setTaskStatus(id, s);
            }}
            className={cn(
              "flex min-h-64 flex-col rounded-3xl border bg-muted/60 p-2.5 transition-colors",
              over === s && "border-primary bg-accent",
            )}
          >
            <div className="mb-2 flex items-center justify-between px-1.5 pt-1">
              <span className={cn("rounded-full px-2.5 py-0.5 font-display text-sm font-bold", meta.pill)}>
                {meta.emoji} {meta.label}
              </span>
              <span className="text-xs font-bold text-muted-foreground">{col.length}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <AnimatePresence initial={false}>
                {col.map((t) => (
                  <KanbanCard key={t.id} task={t} />
                ))}
              </AnimatePresence>
              {col.length === 0 && (
                <div className="grid flex-1 place-items-center rounded-2xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                  Drop a task here ✨
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function KanbanCard({ task }: { task: Task }) {
  const openTask = useMochi((s) => s.openTask);
  const prog = subtaskProgress(task);
  const idx = STATUS_ORDER.indexOf(task.status);
  const done = task.status === "done";
  return (
    <motion.div
      layout
      layoutId={`kanban-${task.id}`}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
    >
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/task-id", task.id);
          e.dataTransfer.effectAllowed = "move";
        }}
        onClick={() => openTask(task.id)}
        className="group cursor-grab space-y-2 rounded-2xl border bg-card p-3 shadow-soft transition-shadow hover:shadow-pop active:cursor-grabbing"
      >
        <div className="flex items-start gap-2">
          <div className="pt-0.5">
            <TaskCheck size="sm" done={done} onToggle={(el) => toggleTaskDone(task.id, el)} />
          </div>
          <div className={cn("flex-1 text-sm font-semibold leading-snug", done && "text-muted-foreground line-through")}>
            {task.emoji && <span className="mr-1">{task.emoji}</span>}
            {task.title}
          </div>
        </div>
        <div className="flex flex-wrap gap-1">
          <PriorityPill priority={task.priority} />
          {task.dueDate && <DueBadge date={task.dueDate} done={done} />}
          {task.tags.slice(0, 2).map((t) => (
            <TagPill key={t} tag={t} />
          ))}
        </div>
        {prog.total > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
              <span>Subtasks</span>
              <span>
                {prog.done}/{prog.total}
              </span>
            </div>
            <ProgressBar pct={prog.pct} />
          </div>
        )}
        <div className="flex justify-between opacity-0 transition-opacity group-hover:opacity-100">
          <MoveBtn disabled={idx === 0} onClick={() => setTaskStatus(task.id, STATUS_ORDER[idx - 1]!)} dir="left" />
          <MoveBtn
            disabled={idx === STATUS_ORDER.length - 1}
            onClick={() => setTaskStatus(task.id, STATUS_ORDER[idx + 1]!)}
            dir="right"
          />
        </div>
      </div>
    </motion.div>
  );
}

function MoveBtn({ dir, disabled, onClick }: { dir: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="squish grid size-6 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-blush hover:text-blush-foreground disabled:invisible"
      aria-label={dir === "left" ? "Move to previous column" : "Move to next column"}
    >
      {dir === "left" ? <ChevronLeft className="size-3.5" /> : <ChevronRight className="size-3.5" />}
    </button>
  );
}
