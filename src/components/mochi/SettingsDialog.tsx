import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { exportBackup, useMochi } from "@/lib/mochi/store";
import { parseBackup } from "@/lib/mochi/schema";
import { playChime } from "@/lib/mochi/sound";
import { Kbd } from "./bits";

export function SettingsDialog() {
  const open = useMochi((s) => s.settingsOpen);
  const setOpen = useMochi((s) => s.setSettingsOpen);
  const settings = useMochi((s) => s.settings);
  const updateSettings = useMochi((s) => s.updateSettings);
  const importData = useMochi((s) => s.importData);
  const resetToSample = useMochi((s) => s.resetToSample);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const doExport = () => {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mochitask-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Backup saved 💾");
  };

  const doImport = async (file: File) => {
    try {
      importData(parseBackup(await file.text()));
      toast("Backup restored! Welcome back 🌸");
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't read that file");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setConfirmReset(false);
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">⚙️ Cozy settings</DialogTitle>
          <DialogDescription>Everything lives privately on this device. No account needed.</DialogDescription>
        </DialogHeader>

        <div className="space-y-1 rounded-2xl border bg-background/60 p-2">
          <Row label="🌙 Cozy Midnight theme" hint="Gentle on the eyes at night">
            <Switch
              checked={settings.theme === "dark"}
              onCheckedChange={(c) => updateSettings({ theme: c ? "dark" : "light" })}
            />
          </Row>
          <Row label="🔔 Completion chime" hint="A soft melody when you finish a task">
            <Switch
              checked={settings.soundOn}
              onCheckedChange={(c) => {
                updateSettings({ soundOn: c });
                if (c) playChime();
              }}
            />
          </Row>
        </div>

        <div className="space-y-2">
          <div className="font-display text-sm font-bold">Backup</div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="matcha" onClick={doExport}>
              <Download /> Export Backup (JSON)
            </Button>
            <Button variant="soft" onClick={() => fileRef.current?.click()}>
              <Upload /> Import Backup
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void doImport(f);
              e.target.value = "";
            }}
          />
          {confirmReset ? (
            <div className="rounded-2xl bg-blush p-3 text-sm text-blush-foreground">
              This replaces everything with the sample pages. Export a backup first if you want to keep your tasks.
              <div className="mt-2 flex gap-2">
                <Button size="sm" variant="soft" onClick={() => setConfirmReset(false)}>
                  Never mind
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    resetToSample();
                    setConfirmReset(false);
                    setOpen(false);
                    toast("Fresh sample workspace ready 🌸");
                  }}
                >
                  Yes, reset
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => setConfirmReset(true)}>
              <RotateCcw /> Reset to Sample Data
            </Button>
          )}
        </div>

        <div className="space-y-1.5 rounded-2xl bg-lavender/60 p-3 text-xs text-lavender-foreground">
          <div className="font-display text-sm font-bold">Keyboard shortcuts</div>
          <div className="flex justify-between"><span>Command & search palette</span><Kbd>Ctrl K</Kbd></div>
          <div className="flex justify-between"><span>Quick-add task</span><Kbd>Ctrl N</Kbd></div>
          <div className="flex justify-between"><span>Close drawers & dialogs</span><Kbd>Esc</Kbd></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2">
      <div className="flex-1">
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-xs text-muted-foreground">{hint}</div>
      </div>
      {children}
    </div>
  );
}
