import { Moon, Plus, Settings, Sun, Timer } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useMochi } from "@/lib/mochi/store";
import { useTimer } from "@/lib/mochi/timer";
import { SMART_VIEWS, STATUS_META } from "@/lib/mochi/constants";
import { Kbd } from "./bits";

export function CommandPalette() {
  const open = useMochi((s) => s.paletteOpen);
  const setOpen = useMochi((s) => s.setPaletteOpen);
  const pages = useMochi((s) => s.pages);
  const tasks = useMochi((s) => s.tasks);
  const select = useMochi((s) => s.select);
  const openTask = useMochi((s) => s.openTask);
  const theme = useMochi((s) => s.settings.theme);
  const updateSettings = useMochi((s) => s.updateSettings);
  const setSettingsOpen = useMochi((s) => s.setSettingsOpen);
  const focusQuickAdd = useMochi((s) => s.focusQuickAdd);
  const timer = useTimer();

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <DialogTitle className="sr-only">Command palette</DialogTitle>
      <DialogDescription className="sr-only">Jump to a page, view or task</DialogDescription>
      <CommandInput placeholder="Search tasks, #tags, pages… or type a command" />
      <CommandList className="max-h-[420px]">
        <CommandEmpty>
          <div className="py-4 text-center">
            <div className="text-2xl">🐾</div>
            Mochi couldn't find that one.
          </div>
        </CommandEmpty>
        <CommandGroup heading="Smart views">
          {SMART_VIEWS.map((v) => (
            <CommandItem key={v.id} value={`view ${v.label}`} onSelect={() => run(() => select({ kind: "smart", id: v.id }))}>
              <span className="text-base">{v.emoji}</span> {v.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Pages">
          {pages.map((p) => (
            <CommandItem key={p.id} value={`page ${p.title}`} onSelect={() => run(() => select({ kind: "page", id: p.id }))}>
              <span className="text-base">{p.emojiIcon}</span> {p.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Tasks">
          {tasks.map((t) => (
            <CommandItem
              key={t.id}
              value={`${t.title} ${t.tags.map((x) => `#${x} ${x}`).join(" ")} ${t.id}`}
              onSelect={() =>
                run(() => {
                  if (t.pageId) select({ kind: "page", id: t.pageId });
                  openTask(t.id);
                })
              }
            >
              <span className="text-base">{t.emoji ?? STATUS_META[t.status].emoji}</span>
              <span className={t.status === "done" ? "flex-1 text-muted-foreground line-through" : "flex-1"}>{t.title}</span>
              {t.tags.slice(0, 2).map((tag) => (
                <span key={tag} className="text-[11px] text-muted-foreground">
                  #{tag}
                </span>
              ))}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem value="action new task add" onSelect={() => run(focusQuickAdd)}>
            <Plus /> New task <span className="ml-auto"><Kbd>Ctrl N</Kbd></span>
          </CommandItem>
          <CommandItem value="action timer focus pomodoro" onSelect={() => run(timer.running ? timer.pause : timer.start)}>
            <Timer /> {timer.running ? "Pause timer" : "Start focus timer"}
          </CommandItem>
          <CommandItem
            value="action theme toggle dark light midnight milk tea"
            onSelect={() => run(() => updateSettings({ theme: theme === "light" ? "dark" : "light" }))}
          >
            {theme === "light" ? <Moon /> : <Sun />} Switch to {theme === "light" ? "Cozy Midnight" : "Milk Tea"}
          </CommandItem>
          <CommandItem value="action settings backup export import" onSelect={() => run(() => setSettingsOpen(true))}>
            <Settings /> Settings & backup
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
