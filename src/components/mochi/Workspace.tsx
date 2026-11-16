import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown, Columns3, List, Palette } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMochi } from "@/lib/mochi/store";
import { COVER_CLASS, COVER_LABEL, MOOD_META, SMART_VIEW_COVER, SMART_VIEWS } from "@/lib/mochi/constants";
import { tasksForSelection } from "@/lib/mochi/selectors";
import type { CoverPattern, ViewMode } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { EmojiPicker } from "./bits";
import { QuickAddBar } from "./QuickAddBar";
import { ListView } from "./ListView";
import { KanbanView } from "./KanbanView";
import { CalendarView } from "./CalendarView";
import { MochiCat, useMascotPose } from "./Mascot";

const SMART_CALLOUT: Record<string, string> = {
  today: "Pick just three things that would make today feel good. Everything else can wait. ⭐",
  inbox: "A soft landing spot for stray thoughts. Sort them into pages when you're ready. 📥",
  upcoming: "Future you says thank you for planning ahead. 💌",
  all: "Every little thing, all in one cozy place. 🗂️",
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function Workspace() {
  const selection = useMochi((s) => s.selection);
  const allTasks = useMochi((s) => s.tasks);
  const pages = useMochi((s) => s.pages);
  const viewMode = useMochi((s) => s.settings.viewMode);
  const updateSettings = useMochi((s) => s.updateSettings);
  const page = selection.kind === "page" ? pages.find((p) => p.id === selection.id) : undefined;
  const tasks = useMemo(() => tasksForSelection(allTasks, selection), [allTasks, selection]);
  const key = `${selection.kind}:${selection.id}`;

  return (
    <main className="min-w-0 flex-1 overflow-y-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          <PageHeader />
          <div className="mx-auto max-w-5xl space-y-5 px-10 pb-16">
            <div className="flex items-center gap-3">
              <ViewTabs value={viewMode} onChange={(v) => updateSettings({ viewMode: v })} />
              <span className="ml-auto text-xs font-semibold text-muted-foreground">
                {tasks.filter((t) => t.status === "done").length} of {tasks.length} done
              </span>
            </div>
            <QuickAddBar />
            {tasks.length === 0 ? (
              <EmptyState />
            ) : viewMode === "list" ? (
              <ListView tasks={tasks} showPage={!page} />
            ) : viewMode === "kanban" ? (
              <KanbanView tasks={tasks} />
            ) : (
              <CalendarView tasks={tasks} />
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function PageHeader() {
  const selection = useMochi((s) => s.selection);
  const page = useMochi((s) => (selection.kind === "page" ? s.pages.find((p) => p.id === selection.id) : undefined));
  const updatePage = useMochi((s) => s.updatePage);
  const mood = useMochi((s) => s.settings.mood);
  const calloutOpen = useMochi((s) => s.settings.calloutOpen);
  const updateSettings = useMochi((s) => s.updateSettings);
  const smart = selection.kind === "smart" ? SMART_VIEWS.find((v) => v.id === selection.id) : undefined;
  const ck = `${selection.kind}:${selection.id}`;
  const open = calloutOpen[ck] ?? true;

  const cover: CoverPattern = page ? page.coverPattern : SMART_VIEW_COVER[smart?.id ?? "today"];
  const emoji = page ? page.emojiIcon : smart?.emoji;
  const title = page ? page.title : smart?.label;
  const callout = page ? page.calloutNote : SMART_CALLOUT[smart?.id ?? "today"];

  return (
    <div className="mb-6">
      <div className={cn("group relative h-40 w-full", COVER_CLASS[cover])}>
        {page && (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="squish absolute right-6 bottom-3 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1.5 text-xs font-bold opacity-0 shadow-soft transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
              >
                <Palette className="size-3.5" /> Change cover
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80">
              <div className="mb-2 font-display text-xs font-bold text-muted-foreground">Pastel covers</div>
              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(COVER_CLASS) as CoverPattern[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={COVER_LABEL[c]}
                    onClick={() => updatePage(page.id, { coverPattern: c })}
                    className={cn(
                      "squish h-12 rounded-xl border-2",
                      COVER_CLASS[c],
                      page.coverPattern === c ? "border-primary" : "border-transparent",
                    )}
                  />
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      <div className="mx-auto max-w-5xl px-10">
        <div className="relative z-10 -mt-10 mb-2">
          {page ? (
            <EmojiPicker value={page.emojiIcon} onChange={(e) => updatePage(page.id, { emojiIcon: e })}>
              <motion.button
                type="button"
                whileHover={{ rotate: -6, scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                className="grid size-20 place-items-center rounded-3xl border-4 border-background bg-card text-5xl shadow-pop"
                aria-label="Change page icon"
              >
                {emoji}
              </motion.button>
            </EmojiPicker>
          ) : (
            <div className="grid size-20 place-items-center rounded-3xl border-4 border-background bg-card text-5xl shadow-pop">
              {emoji}
            </div>
          )}
        </div>
        {page ? (
          <input
            key={page.id}
            defaultValue={page.title}
            onBlur={(e) => updatePage(page.id, { title: e.target.value.trim() || page.title })}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            aria-label="Page title"
            className="w-full bg-transparent font-display text-4xl font-bold outline-none placeholder:text-muted-foreground"
          />
        ) : (
          <div>
            <h1 className="font-display text-4xl font-bold">{title}</h1>
            {smart?.id === "today" && (
              <p className="mt-1 text-sm text-muted-foreground">
                {greeting()}! Feeling {MOOD_META[mood].label.toLowerCase()} {MOOD_META[mood].emoji}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 rounded-2xl border bg-butter/50 shadow-soft">
          <button
            type="button"
            onClick={() => updateSettings({ calloutOpen: { ...calloutOpen, [ck]: !open } })}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-bold"
          >
            <span>💌</span>
            <span className="flex-1 font-display">Little note to self</span>
            <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", !open && "-rotate-90")} />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                {page ? (
                  <textarea
                    key={page.id}
                    defaultValue={page.calloutNote}
                    onBlur={(e) => updatePage(page.id, { calloutNote: e.target.value })}
                    rows={2}
                    placeholder="Write a daily affirmation or reminder…"
                    className="w-full resize-none bg-transparent px-4 pb-3 text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
                  />
                ) : (
                  <p className="px-4 pb-3 text-sm leading-relaxed">{callout}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

const TABS: { id: ViewMode; label: string; icon: typeof List }[] = [
  { id: "list", label: "List", icon: List },
  { id: "kanban", label: "Board", icon: Columns3 },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
];

function ViewTabs({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div className="flex rounded-full bg-muted p-1" role="tablist">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "squish relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold",
            value === t.id ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {value === t.id && (
            <motion.span
              layoutId="view-tab"
              className="absolute inset-0 rounded-full bg-card shadow-soft"
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
            />
          )}
          <t.icon className="relative size-3.5" />
          <span className="relative">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function EmptyState() {
  const { pose } = useMascotPose();
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed py-14 text-center">
      <MochiCat pose={pose === "normal" ? "sleep" : pose} size={72} />
      <div className="font-display text-lg font-bold">Nothing here yet</div>
      <p className="max-w-xs text-sm text-muted-foreground">
        Mochi is napping. Add a task above when you're ready — no rush. ☁️
      </p>
    </div>
  );
}
