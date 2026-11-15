import { useState } from "react";
import { motion, Reorder } from "framer-motion";
import { ChevronsLeft, ChevronsRight, Headphones, MoreHorizontal, Moon, Palette, Pencil, Plus, Search, Settings, Sun, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
import { useMochi } from "@/lib/mochi/store";
import { COVER_CLASS, COVER_LABEL, MOOD_META, SMART_VIEWS } from "@/lib/mochi/constants";
import { openCount } from "@/lib/mochi/selectors";
import type { CoverPattern, Mood, Page } from "@/lib/mochi/types";
import { cn } from "@/lib/utils";
import { MochiCat, useMascotPose } from "./Mascot";
import { PomodoroTimer } from "./PomodoroTimer";
import { EmojiPicker, Kbd } from "./bits";
import { AccountMenu } from "./AccountMenu";

export function Sidebar() {
  const collapsed = useMochi((s) => s.settings.sidebarCollapsed);
  const updateSettings = useMochi((s) => s.updateSettings);
  const { pose, copy } = useMascotPose();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 272 }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="flex h-full shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {collapsed ? (
        <CollapsedRail pose={pose} onExpand={() => updateSettings({ sidebarCollapsed: false })} />
      ) : (
        <>
          <div className="space-y-3 px-4 pt-4 pb-2">
            <div className="flex items-center gap-2.5">
              <div className="rounded-2xl bg-blush p-1 shadow-soft" title={copy}>
                <MochiCat pose={pose} size={38} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-bold leading-tight">MochiTask</div>
                <div className="truncate text-[11px] text-muted-foreground">{copy}</div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => updateSettings({ sidebarCollapsed: true })}
                aria-label="Collapse sidebar"
              >
                <ChevronsLeft />
              </Button>
            </div>
            <MoodSelector />
            <SearchTrigger />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            <SmartViewList />
            <PagesSection />
          </div>
          <div className="space-y-2 border-t border-sidebar-border p-3">
            <PomodoroTimer />
            <LofiButton />
            <FooterButtons />
            <AccountMenu />
          </div>
        </>
      )}
    </motion.aside>
  );
}

function MoodSelector() {
  const mood = useMochi((s) => s.settings.mood);
  const updateSettings = useMochi((s) => s.updateSettings);
  return (
    <div className="flex gap-1 rounded-full bg-sidebar-accent p-1" role="radiogroup" aria-label="Your mood">
      {(Object.keys(MOOD_META) as Mood[]).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mood === m}
          title={MOOD_META[m].label}
          onClick={() => updateSettings({ mood: m })}
          className={cn(
            "squish flex flex-1 items-center justify-center gap-1 rounded-full py-1 text-[11px] font-bold",
            mood === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground",
          )}
        >
          <span>{MOOD_META[m].emoji}</span>
          {mood === m && <span>{MOOD_META[m].label}</span>}
        </button>
      ))}
    </div>
  );
}

function SearchTrigger() {
  const setPaletteOpen = useMochi((s) => s.setPaletteOpen);
  return (
    <button
      type="button"
      onClick={() => setPaletteOpen(true)}
      className="squish flex w-full items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-left text-sm text-muted-foreground shadow-soft hover:border-primary"
    >
      <Search className="size-4" />
      <span className="flex-1">Search or jump…</span>
      <Kbd>Ctrl K</Kbd>
    </button>
  );
}

function SmartViewList() {
  const tasks = useMochi((s) => s.tasks);
  const selection = useMochi((s) => s.selection);
  const select = useMochi((s) => s.select);
  return (
    <nav className="space-y-0.5 pt-2">
      <SectionLabel>Smart views</SectionLabel>
      {SMART_VIEWS.map((v) => {
        const active = selection.kind === "smart" && selection.id === v.id;
        const count = openCount(tasks, v.id);
        return (
          <button
            key={v.id}
            type="button"
            onClick={() => select({ kind: "smart", id: v.id })}
            className={cn(
              "squish flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm font-medium",
              active ? "bg-card font-bold shadow-soft" : "hover:bg-sidebar-accent",
            )}
          >
            <span className="text-base">{v.emoji}</span>
            <span className="flex-1 text-left">{v.label}</span>
            {count > 0 && (
              <span className={cn("min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold", v.badge)}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-2.5 pt-3 pb-1">
      <span className="font-display text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {children}
      </span>
      {action}
    </div>
  );
}

function PagesSection() {
  const pages = useMochi((s) => s.pages);
  const reorderPages = useMochi((s) => s.reorderPages);
  const addPage = useMochi((s) => s.addPage);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("🌷");
  const sorted = [...pages].sort((a, b) => a.order - b.order);

  const submit = () => {
    const t = title.trim();
    if (t) addPage({ title: t, emojiIcon: emoji });
    setTitle("");
    setEmoji("🌷");
    setAdding(false);
  };

  return (
    <div>
      <SectionLabel
        action={
          <Button variant="ghost" size="icon-sm" onClick={() => setAdding(true)} aria-label="Add page">
            <Plus />
          </Button>
        }
      >
        Pages
      </SectionLabel>
      <Reorder.Group axis="y" values={sorted} onReorder={reorderPages} className="space-y-0.5">
        {sorted.map((p) => (
          <PageItem key={p.id} page={p} />
        ))}
      </Reorder.Group>
      {adding ? (
        <div className="mt-1 flex items-center gap-1.5 rounded-xl border bg-card px-2 py-1 shadow-soft">
          <EmojiPicker value={emoji} onChange={setEmoji}>
            <button type="button" className="squish rounded-lg px-1 text-base hover:bg-accent" aria-label="Pick page icon">
              {emoji}
            </button>
          </EmojiPicker>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") {
                e.stopPropagation();
                setAdding(false);
              }
            }}
            onBlur={(e) => {
              if (!e.relatedTarget) submit();
            }}
            placeholder="Page name…"
            className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="squish mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-sidebar-accent"
        >
          <Plus className="size-4" /> Add Page
        </button>
      )}
    </div>
  );
}

function PageItem({ page }: { page: Page }) {
  const selection = useMochi((s) => s.selection);
  const select = useMochi((s) => s.select);
  const updatePage = useMochi((s) => s.updatePage);
  const deletePage = useMochi((s) => s.deletePage);
  const count = useMochi((s) => s.tasks.filter((t) => t.pageId === page.id && t.status !== "done").length);
  const [renaming, setRenaming] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const active = selection.kind === "page" && selection.id === page.id;

  return (
    <Reorder.Item value={page} className="group relative list-none" whileDrag={{ scale: 1.03 }}>
      <div
        className={cn(
          "squish flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm font-medium",
          active ? "bg-card font-bold shadow-soft" : "hover:bg-sidebar-accent",
        )}
        onClick={() => !renaming && select({ kind: "page", id: page.id })}
      >
        <EmojiPicker value={page.emojiIcon} onChange={(e) => updatePage(page.id, { emojiIcon: e })}>
          <button type="button" onClick={(e) => e.stopPropagation()} className="rounded-md text-base hover:bg-accent" aria-label="Change page icon">
            {page.emojiIcon}
          </button>
        </EmojiPicker>
        {renaming ? (
          <input
            autoFocus
            defaultValue={page.title}
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => {
              updatePage(page.id, { title: e.target.value.trim() || page.title });
              setRenaming(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                e.stopPropagation();
                setRenaming(false);
              }
            }}
            className="min-w-0 flex-1 rounded-md bg-card px-1 outline-none ring-2 ring-ring"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-left">{page.title}</span>
        )}
        {count > 0 && (
          <span className="text-[11px] font-bold text-muted-foreground group-hover:hidden">{count}</span>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="hidden rounded-md p-0.5 text-muted-foreground hover:bg-accent group-hover:block data-[state=open]:block"
              aria-label={`Options for ${page.title}`}
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onSelect={() => setRenaming(true)}>
              <Pencil /> Rename
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Palette className="mr-2 size-4" /> Change cover
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-52 rounded-2xl p-1.5">
                {(Object.keys(COVER_CLASS) as CoverPattern[]).map((c) => (
                  <DropdownMenuItem key={c} onSelect={() => updatePage(page.id, { coverPattern: c })}>
                    <span className={cn("size-4 rounded-md border", COVER_CLASS[c])} />
                    {COVER_LABEL[c]}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setConfirm(true)} className="text-destructive focus:text-destructive">
              <Trash2 /> Delete page
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Say goodbye to {page.emojiIcon} {page.title}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Don't worry — its tasks will be tucked safely into your Inbox. 📥
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deletePage(page.id)}
            >
              Delete page
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Reorder.Item>
  );
}

function LofiButton({ compact = false }: { compact?: boolean }) {
  const open = useMochi((s) => s.lofiOpen);
  const setOpen = useMochi((s) => s.setLofiOpen);
  return compact ? (
    <Button variant={open ? "kawaii" : "soft"} size="icon" onClick={() => setOpen(!open)} aria-label="Lofi radio">
      <Headphones />
    </Button>
  ) : (
    <Button variant={open ? "kawaii" : "matcha"} size="sm" className="w-full" onClick={() => setOpen(!open)}>
      <Headphones /> {open ? "Hide lofi radio" : "Lofi radio"}
    </Button>
  );
}

function FooterButtons() {
  const theme = useMochi((s) => s.settings.theme);
  const updateSettings = useMochi((s) => s.updateSettings);
  const setSettingsOpen = useMochi((s) => s.setSettingsOpen);
  return (
    <div className="flex gap-1.5">
      <Button
        variant="soft"
        size="sm"
        className="flex-1"
        onClick={() => updateSettings({ theme: theme === "light" ? "dark" : "light" })}
      >
        {theme === "light" ? <Moon /> : <Sun />}
        {theme === "light" ? "Cozy Midnight" : "Milk Tea"}
      </Button>
      <Button variant="soft" size="icon-sm" className="h-8 w-8" onClick={() => setSettingsOpen(true)} aria-label="Settings">
        <Settings />
      </Button>
    </div>
  );
}

function CollapsedRail({ pose, onExpand }: { pose: ReturnType<typeof useMascotPose>["pose"]; onExpand: () => void }) {
  const selection = useMochi((s) => s.selection);
  const select = useMochi((s) => s.select);
  const pages = useMochi((s) => s.pages);
  const theme = useMochi((s) => s.settings.theme);
  const updateSettings = useMochi((s) => s.updateSettings);
  const setPaletteOpen = useMochi((s) => s.setPaletteOpen);
  const setSettingsOpen = useMochi((s) => s.setSettingsOpen);
  const item = (active: boolean) =>
    cn("squish grid size-10 place-items-center rounded-xl text-lg", active ? "bg-card shadow-soft" : "hover:bg-sidebar-accent");

  return (
    <div className="flex h-full flex-col items-center gap-1 py-4">
      <div className="mb-2 rounded-2xl bg-blush p-1 shadow-soft">
        <MochiCat pose={pose} size={34} />
      </div>
      <Button variant="ghost" size="icon-sm" onClick={onExpand} aria-label="Expand sidebar">
        <ChevronsRight />
      </Button>
      <button type="button" className={item(false)} onClick={() => setPaletteOpen(true)} aria-label="Search">
        <Search className="size-4" />
      </button>
      <div className="my-1 h-px w-8 bg-sidebar-border" />
      {SMART_VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          title={v.label}
          className={item(selection.kind === "smart" && selection.id === v.id)}
          onClick={() => select({ kind: "smart", id: v.id })}
        >
          {v.emoji}
        </button>
      ))}
      <div className="my-1 h-px w-8 bg-sidebar-border" />
      <div className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto">
        {[...pages]
          .sort((a, b) => a.order - b.order)
          .map((p) => (
            <button
              key={p.id}
              type="button"
              title={p.title}
              className={item(selection.kind === "page" && selection.id === p.id)}
              onClick={() => select({ kind: "page", id: p.id })}
            >
              {p.emojiIcon}
            </button>
          ))}
      </div>
      <PomodoroTimer compact />
      <LofiButton compact />
      <Button
        variant="soft"
        size="icon"
        onClick={() => updateSettings({ theme: theme === "light" ? "dark" : "light" })}
        aria-label="Toggle theme"
      >
        {theme === "light" ? <Moon /> : <Sun />}
      </Button>
      <Button variant="soft" size="icon" onClick={() => setSettingsOpen(true)} aria-label="Settings">
        <Settings />
      </Button>
      <AccountMenu compact />
    </div>
  );
}
