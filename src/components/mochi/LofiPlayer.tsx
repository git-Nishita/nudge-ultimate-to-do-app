import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Headphones, Link2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMochi } from "@/lib/mochi/store";
import { embedUrl, LOFI_STATIONS, parseSpotifyLink } from "@/lib/mochi/spotify";
import { cn } from "@/lib/utils";

/** Floating Spotify lofi player. The player stays mounted once opened so music keeps playing. */
export function LofiPlayer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const uri = useMochi((s) => s.settings.spotifyUri);
  const dark = useMochi((s) => s.settings.theme === "dark");
  const updateSettings = useMochi((s) => s.updateSettings);
  const [everOpened, setEverOpened] = useState(false);
  const [link, setLink] = useState("");
  if (open && !everOpened) setEverOpened(true);

  const usePasted = () => {
    const parsed = parseSpotifyLink(link);
    if (!parsed) {
      toast.error("That doesn't look like a Spotify link 🥺");
      return;
    }
    updateSettings({ spotifyUri: parsed });
    setLink("");
    toast("Now playing your pick 🎶");
  };

  if (!everOpened) return null;

  return (
    <motion.div
      initial={false}
      animate={open ? { opacity: 1, y: 0, pointerEvents: "auto" } : { opacity: 0, y: 16, pointerEvents: "none" }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="fixed bottom-4 left-[288px] z-40 w-[22rem] rounded-3xl border bg-card p-3 shadow-pop"
      aria-hidden={!open}
    >
      <div className="mb-2 flex items-center gap-2 px-1">
        <Headphones className="size-4 text-primary" />
        <span className="flex-1 font-display text-sm font-bold">Lofi radio</span>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Hide player (music keeps playing)">
          <X />
        </Button>
      </div>
      <div className="mb-2 flex flex-wrap gap-1">
        {LOFI_STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => updateSettings({ spotifyUri: s.uri })}
            className={cn(
              "squish rounded-full px-2.5 py-1 text-[11px] font-bold",
              uri === s.uri ? "bg-blush text-blush-foreground shadow-soft" : "bg-muted text-muted-foreground hover:bg-accent",
            )}
          >
            {s.emoji} {s.label}
          </button>
        ))}
      </div>
      <iframe
        key={`${uri}-${dark}`}
        title="Spotify lofi player"
        src={embedUrl(uri, dark)}
        width="100%"
        height="152"
        className="rounded-2xl border-0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
      <div className="mt-2 flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1">
        <Link2 className="size-3.5 text-muted-foreground" />
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && usePasted()}
          placeholder="Paste any Spotify playlist link…"
          aria-label="Spotify link"
          className="min-w-0 flex-1 bg-transparent py-1 text-xs outline-none placeholder:text-muted-foreground"
        />
        <button type="button" onClick={usePasted} className="squish rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-primary-foreground">
          Play
        </button>
      </div>
      <p className="mt-1.5 px-1 text-[10px] leading-snug text-muted-foreground">
        Sign in to Spotify in this browser for full songs — otherwise you'll hear 30-second previews.
      </p>
    </motion.div>
  );
}
