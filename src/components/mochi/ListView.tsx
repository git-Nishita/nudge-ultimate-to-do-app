import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useMochi } from "@/lib/mochi/store";
import { STATUS_META, STATUS_ORDER } from "@/lib/mochi/constants";
import { toggleTaskDone } from "@/lib/mochi/effects";
import type { Task, TaskStatus } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { TaskCheck } from "./bits";
import { TaskMeta } from "./TaskMeta";

export function ListView({ tasks, showPage }: { tasks: Task[]; showPage: boolean }) {
  return (
    <div className="space-y-5">
      {STATUS_ORDER.map((s) => (
        <StatusGroup key={s} status={s} tasks={tasks.filter((t) => t.status === s)} showPage={showPage} />
      ))}
    </div>
  );
}

function StatusGroup({ status, tasks, showPage }: { status: TaskStatus; tasks: Task[]; showPage: boolean }) {
  const [open, setOpen] = useState(true);
  const meta = STATUS_META[status];
  return (
    <section>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="squish mb-2 flex items-center gap-2 rounded-full px-1 text-sm font-bold"
      >
        <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", !open && "-rotate-90")} />
        <span className={cn("rounded-full px-2.5 py-0.5 font-display", meta.pill)}>
          {meta.emoji} {meta.label}
        </span>
        <span className="text-xs text-muted-foreground">{tasks.length}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="space-y-1.5 overflow-hidden"
          >
            <AnimatePresence initial={false}>
              {tasks.map((t) => (
                <TaskRow key={t.id} task={t} showPage={showPage} />
              ))}
            </AnimatePresence>
            {tasks.length === 0 && (
              <li className="rounded-2xl border border-dashed px-4 py-3 text-xs text-muted-foreground">
                {status === "done" ? "Nothing finished yet — you've got this 🌱" : "Nothing here. Cozy! ☁️"}
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </section>
  );
}

function TaskRow({ task, showPage }: { task: Task; showPage: boolean }) {
  const openTask = useMochi((s) => s.openTask);
  const done = task.status === "done";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      onClick={() => openTask(task.id)}
      className="group flex cursor-pointer items-start gap-3 rounded-2xl border bg-card px-3.5 py-2.5 shadow-soft transition-shadow hover:shadow-pop"
    >
      <div className="pt-0.5">
        <TaskCheck done={done} onToggle={(el) => toggleTaskDone(task.id, el)} />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className={cn("text-sm font-semibold", done && "text-muted-foreground line-through decoration-2")}>
          {task.emoji && <span className="mr-1.5">{task.emoji}</span>}
          {task.title}
        </div>
        <TaskMeta task={task} showPage={showPage} />
      </div>
    </motion.li>
  );
}
