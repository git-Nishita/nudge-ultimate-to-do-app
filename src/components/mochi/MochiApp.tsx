import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Toaster } from "@/components/ui/sonner";
import { loadWorkspaceFor, useMochi } from "@/lib/mochi/store";
import { fetchProfile, saveProfilePrefs, useAccount } from "@/lib/mochi/account";
import type { Mood, ThemeMode } from "@/lib/mochi/types";
import { LofiPlayer } from "./LofiPlayer";
import { Sidebar } from "./Sidebar";
import { Workspace } from "./Workspace";
import { TaskDrawer } from "./TaskDrawer";
import { CommandPalette } from "./CommandPalette";
import { SettingsDialog } from "./SettingsDialog";

export default function MochiApp({ user }: { user: User }) {
  const [ready, setReady] = useState(false);
  const theme = useMochi((s) => s.settings.theme);
  const mood = useMochi((s) => s.settings.mood);
  const lofiOpen = useMochi((s) => s.lofiOpen);
  const setLofiOpen = useMochi((s) => s.setLofiOpen);
  const setAccount = useAccount((s) => s.setAccount);

  // Load this person's saved workspace on this device, then apply their profile.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await loadWorkspaceFor(user.id);
      const meta = user.user_metadata as Record<string, string | undefined>;
      let displayName = meta["full_name"] ?? meta["name"] ?? user.email?.split("@")[0] ?? "Friend";
      let avatarUrl = meta["avatar_url"] ?? meta["picture"] ?? null;
      try {
        const profile = await fetchProfile(user.id);
        if (profile) {
          displayName = profile.display_name ?? displayName;
          avatarUrl = profile.avatar_url ?? avatarUrl;
          useMochi.getState().updateSettings({
            theme: profile.theme as ThemeMode,
            mood: profile.mood as Mood,
          });
        }
      } catch (e) {
        console.error("Could not load profile", e);
      }
      if (cancelled) return;
      setAccount({ id: user.id, email: user.email ?? null, displayName, avatarUrl });
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, setAccount]);

  // Keep theme and mood saved on the profile.
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => void saveProfilePrefs(user.id, { theme, mood }), 600);
    return () => clearTimeout(t);
  }, [ready, theme, mood, user.id]);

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

  if (!ready) {
    return (
      <div className="grid h-screen place-items-center bg-background">
        <div className="font-display text-lg font-bold text-muted-foreground">🐾 Waking up Mochi…</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <Workspace />
      <TaskDrawer />
      <CommandPalette />
      <SettingsDialog />
      <LofiPlayer open={lofiOpen} onClose={() => setLofiOpen(false)} />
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
