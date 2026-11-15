import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useMochi } from "@/lib/mochi/store";
import { Sidebar } from "./Sidebar";
import { Workspace } from "./Workspace";
import { TaskDrawer } from "./TaskDrawer";
import { CommandPalette } from "./CommandPalette";
import { SettingsDialog } from "./SettingsDialog";

export default function MochiApp() {
  const theme = useMochi((s) => s.settings.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1E1B24" : "#FDFBF7");
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      const s = useMochi.getState();
      if (mod && k === "k") {
        e.preventDefault();
        s.setPaletteOpen(!s.paletteOpen);
      } else if (mod && k === "n") {
        e.preventDefault();
        s.setPaletteOpen(false);
        s.openTask(null);
        s.focusQuickAdd();
      } else if (e.key === "Escape") {
        // Radix closes its own overlays; this is a fallback for anything left open.
        if (s.paletteOpen) s.setPaletteOpen(false);
        else if (s.openTaskId) s.openTask(null);
        else if (s.settingsOpen) s.setSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <Workspace />
      <TaskDrawer />
      <CommandPalette />
      <SettingsDialog />
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "!rounded-2xl !border-border !bg-card !text-foreground !shadow-pop !font-semibold",
          },
        }}
      />
    </div>
  );
}
