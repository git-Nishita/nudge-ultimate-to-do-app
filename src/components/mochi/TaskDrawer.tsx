import { useState, type ReactNode } from "react";
import { Reorder } from "framer-motion";
import { parseISO } from "date-fns";
import { Copy, GripVertical, Plus, Star, Trash2, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useMochi } from "@/lib/mochi/store";
import { ENERGY_META, ENERGY_ORDER, PRIORITY_ORDER, STATUS_ORDER, tagColor } from "@/lib/mochi/constants";
import { setTaskStatus } from "@/lib/mochi/effects";
import { subtaskProgress } from "@/lib/mochi/selectors";
import { toggleCheckLine } from "@/lib/mochi/markdown";
import { toISODate } from "@/lib/mochi/dates";
import type { Subtask, Task } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { DueBadge, EmojiPicker, EnergyPill, Pill, PriorityPill, StatusPill, TagPill, TaskCheck } from "./bits";
import { ProgressBar } from "./TaskMeta";
import { MarkdownView } from "./MarkdownView";

export function TaskDrawer() {
  const openTaskId = useMochi((s) => s.openTaskId);
  const task = useMochi((s) => s.tasks.find((t) => t.id === s.openTaskId));
  const openTask = useMochi((s) => s.openTask);
  return (
    <Sheet open={!!openTaskId && !!task} onOpenChange={(o) => !o && openTask(null)}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 overflow-hidden border-l bg-card p-0 sm:max-w-xl [&>button:first-child]:hidden">
        {task && <DrawerBody key={task.id} task={task} />}
      </SheetContent>
    </Sheet>
  );
}

function DrawerBody({ task }: { task: Task }) {
  const updateTask = useMochi((s) => s.updateTask);
  const duplicateTask = useMochi((s) => s.duplicateTask);
  const deleteTask = useMochi((s) => s.deleteTask);
  const openTask = useMochi((s) => s.openTask);
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <div className="flex items-center gap-1.5 border-b px-5 py-3">
        <Button
          variant={task.isPinnedToday ? "kawaii" : "soft"}
          size="sm"
          onClick={() => {
            updateTask(task.id, { isPinnedToday: !task.isPinnedToday });
            if (!task.isPinnedToday) toast("Pinned to Today's Focus ⭐");
          }}
        >
          <Star className={cn(task.isPinnedToday && "fill-current")} />
          {task.isPinnedToday ? "Pinned to Today" : "Pin to Today's Focus"}
        </Button>
        <Button
          variant="soft"
          size="sm"
          onClick={() => {
            const id = duplicateTask(task.id);
            if (id) {
              openTask(id);
              toast("Duplicated! Two of a kind 🍡");
            }
          }}
        >
          <Copy /> Duplicate
        </Button>
        <Button variant="soft" size="icon-sm" className="h-8 w-8" onClick={() => setConfirm(true)} aria-label="Delete task">
          <Trash2 />
        </Button>
        <Button variant="ghost" size="icon-sm" className="ml-auto h-8 w-8" onClick={() => openTask(null)} aria-label="Close">
          <X />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
        <div className="flex items-start gap-3">
          <EmojiPicker value={task.emoji} onChange={(e) => updateTask(task.id, { emoji: e })}>
            <button
              type="button"
              className="squish grid size-12 shrink-0 place-items-center rounded-2xl border bg-background text-2xl shadow-soft"
              aria-label="Pick task emoji"
            >
              {task.emoji ?? "🌱"}
            </button>
          </EmojiPicker>
          <div className="min-w-0 flex-1">
            <SheetTitle className="sr-only">{task.title}</SheetTitle>
            <SheetDescription className="sr-only">Task details</SheetDescription>
            <textarea
              defaultValue={task.title}
              rows={1}
              onBlur={(e) => updateTask(task.id, { title: e.target.value.trim() || task.title })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              aria-label="Task title"
              className="field-sizing-content w-full resize-none bg-transparent font-display text-2xl font-bold leading-tight outline-none"
            />
          </div>
        </div>

        <Properties task={task} />
        <Subtasks task={task} />
        <Notes task={task} />
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Let this task go? 🥺</AlertDialogTitle>
            <AlertDialogDescription>
              "{task.title}" will be deleted for good. That's okay — sometimes letting go is productive too.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                deleteTask(task.id);
                toast("Task deleted. Fresh start 🌷");
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function PropRow({ label, icon, children }: { label: string; icon: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-center gap-2 py-1.5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="w-5 text-center">{icon}</span> {label}
      </div>
      <div className="flex min-h-8 flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}

const trig = "squish rounded-full px-1 py-1 hover:bg-accent";

function Properties({ task }: { task: Task }) {
  const updateTask = useMochi((s) => s.updateTask);
  const pages = useMochi((s) => s.pages);
  const page = pages.find((p) => p.id === task.pageId);
  const [dueOpen, setDueOpen] = useState(false);

  return (
    <div className="mt-5 rounded-2xl border bg-background/60 px-4 py-2">
      <PropRow label="Status" icon="🌱">
        <DropdownMenu>
          <DropdownMenuTrigger className={trig}>
            <StatusPill status={task.status} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {STATUS_ORDER.map((s) => (
              <DropdownMenuItem key={s} onSelect={() => setTaskStatus(task.id, s)}>
                <StatusPill status={s} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PropRow>
      <PropRow label="Priority" icon="🔥">
        <DropdownMenu>
          <DropdownMenuTrigger className={trig}>
            <PriorityPill priority={task.priority} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {PRIORITY_ORDER.map((p) => (
              <DropdownMenuItem key={p} onSelect={() => updateTask(task.id, { priority: p })}>
                <PriorityPill priority={p} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PropRow>
      <PropRow label="Due date" icon="📅">
        <Popover open={dueOpen} onOpenChange={setDueOpen}>
          <PopoverTrigger className={trig}>
            {task.dueDate ? (
              <DueBadge date={task.dueDate} done={task.status === "done"} />
            ) : (
              <Pill className="bg-muted text-muted-foreground">Add date</Pill>
            )}
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-2">
            <Calendar
              mode="single"
              selected={task.dueDate ? parseISO(task.dueDate) : undefined}
              onSelect={(d) => {
                updateTask(task.id, { dueDate: d ? toISODate(d) : null });
                setDueOpen(false);
              }}
            />
            {task.dueDate && (
              <Button
                variant="soft"
                size="sm"
                className="w-full"
                onClick={() => {
                  updateTask(task.id, { dueDate: null });
                  setDueOpen(false);
                }}
              >
                Clear date
              </Button>
            )}
          </PopoverContent>
        </Popover>
      </PropRow>
      <PropRow label="Energy" icon="⚡">
        <DropdownMenu>
          <DropdownMenuTrigger className={trig}>
            <EnergyPill energy={task.energyLevel} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {ENERGY_ORDER.map((e) => (
              <DropdownMenuItem key={e} onSelect={() => updateTask(task.id, { energyLevel: e })}>
                {ENERGY_META[e].emoji} {ENERGY_META[e].label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PropRow>
      <PropRow label="Page" icon="🗂️">
        <DropdownMenu>
          <DropdownMenuTrigger className={trig}>
            <Pill className="border bg-card text-foreground">{page ? `${page.emojiIcon} ${page.title}` : "📥 Inbox"}</Pill>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onSelect={() => updateTask(task.id, { pageId: null })}>📥 Inbox</DropdownMenuItem>
            {pages.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => updateTask(task.id, { pageId: p.id })}>
                {p.emojiIcon} {p.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </PropRow>
      <PropRow label="Tags" icon="🏷️">
        <TagManager task={task} />
      </PropRow>
    </div>
  );
}

function TagManager({ task }: { task: Task }) {
  const updateTask = useMochi((s) => s.updateTask);
  const allTags = useMochi((s) => Array.from(new Set(s.tasks.flatMap((t) => t.tags))).sort().join("|"));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const suggestions = allTags
    .split("|")
    .filter((t) => t && !task.tags.includes(t) && t.includes(draft.toLowerCase()));

  const add = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-");
    if (tag && !task.tags.includes(tag)) updateTask(task.id, { tags: [...task.tags, tag] });
    setDraft("");
  };

  return (
    <>
      {task.tags.map((t) => (
        <TagPill key={t} tag={t} onRemove={() => updateTask(task.id, { tags: task.tags.filter((x) => x !== t) })} />
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="squish inline-flex h-5 items-center gap-0.5 rounded-full border border-dashed px-2 text-[11px] font-semibold text-muted-foreground hover:border-primary">
          <Plus className="size-3" /> tag
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 p-3">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") add(draft);
            }}
            placeholder="Type a tag & press Enter"
            className="w-full rounded-xl border bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          {draft.trim() && (
            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              Create <Pill className={tagColor(draft.trim().toLowerCase())}>#{draft.trim().toLowerCase()}</Pill>
            </div>
          )}
          {suggestions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {suggestions.map((t) => (
                <button key={t} type="button" onClick={() => add(t)} className="squish">
                  <TagPill tag={t} />
                </button>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}

function Subtasks({ task }: { task: Task }) {
  const addSubtask = useMochi((s) => s.addSubtask);
  const reorder = useMochi((s) => s.reorderSubtasks);
  const [text, setText] = useState("");
  const prog = subtaskProgress(task);

  return (
    <section className="mt-6">
      <div className="mb-2 flex items-center gap-2">
        <h3 className="font-display text-base font-bold">✅ Subtasks</h3>
        {prog.total > 0 && (
          <span className="text-xs font-semibold text-muted-foreground">
            {prog.done} / {prog.total} completed
          </span>
        )}
      </div>
      {prog.total > 0 && <ProgressBar pct={prog.pct} className="mb-3 h-2" />}
      <Reorder.Group axis="y" values={task.subtasks} onReorder={(v) => reorder(task.id, v)} className="space-y-1">
        {task.subtasks.map((st) => (
          <SubtaskRow key={st.id} taskId={task.id} st={st} />
        ))}
      </Reorder.Group>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl px-2 py-1">
        <Plus className="size-4 text-muted-foreground" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && text.trim()) {
              addSubtask(task.id, text.trim());
              setText("");
            }
          }}
          placeholder="Add a subtask…"
          className="flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
    </section>
  );
}

function SubtaskRow({ taskId, st }: { taskId: string; st: Subtask }) {
  const updateSubtask = useMochi((s) => s.updateSubtask);
  const deleteSubtask = useMochi((s) => s.deleteSubtask);
  return (
    <Reorder.Item
      value={st}
      className="group flex list-none items-center gap-2 rounded-xl bg-background/60 px-2 py-1.5"
      whileDrag={{ scale: 1.02 }}
    >
      <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100" />
      <TaskCheck size="sm" done={st.completed} onToggle={() => updateSubtask(taskId, st.id, { completed: !st.completed })} />
      <input
        defaultValue={st.text}
        onBlur={(e) => updateSubtask(taskId, st.id, { text: e.target.value })}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-sm outline-none",
          st.completed && "text-muted-foreground line-through",
        )}
      />
      <button
        type="button"
        onClick={() => deleteSubtask(taskId, st.id)}
        className="rounded-full p-0.5 text-muted-foreground opacity-0 hover:bg-accent group-hover:opacity-100"
        aria-label="Delete subtask"
      >
        <X className="size-3.5" />
      </button>
    </Reorder.Item>
  );
}

function Notes({ task }: { task: Task }) {
  const updateTask = useMochi((s) => s.updateTask);
  const [editing, setEditing] = useState(!task.notes);
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-center gap-2">
        <h3 className="font-display text-base font-bold">📝 Notes</h3>
        <div className="ml-auto flex rounded-full bg-muted p-0.5">
          {(["Write", "Preview"] as const).map((m) => {
            const active = (m === "Write") === editing;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setEditing(m === "Write")}
                className={cn("squish rounded-full px-3 py-0.5 text-xs font-bold", active ? "bg-card shadow-soft" : "text-muted-foreground")}
              >
                {m}
              </button>
            );
          })}
        </div>
      </div>
      {editing ? (
        <>
          <textarea
            autoFocus={!!task.notes}
            defaultValue={task.notes}
            onBlur={(e) => updateTask(task.id, { notes: e.target.value })}
            rows={10}
            placeholder={"# A heading\n- a bullet\n[ ] a checklist item\n> a callout\n**bold** and *italic*"}
            className="w-full resize-y rounded-2xl border bg-background/60 p-4 font-mono text-[13px] leading-relaxed outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Tip: # headings · - bullets · [ ] checklists · &gt; callouts · **bold** · *italic*
          </p>
        </>
      ) : task.notes.trim() ? (
        <div
          onDoubleClick={() => setEditing(true)}
          className="cursor-text rounded-2xl border bg-background/60 p-4"
          title="Double-click to edit"
        >
          <MarkdownView source={task.notes} onToggleCheck={(line) => updateTask(task.id, { notes: toggleCheckLine(task.notes, line) })} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="w-full rounded-2xl border border-dashed p-4 text-left text-sm text-muted-foreground"
        >
          Click to jot down thoughts, links or a mini plan… ✍️
        </button>
      )}
    </section>
  );
}
