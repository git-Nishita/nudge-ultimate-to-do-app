import { z } from "zod";
import { DEFAULT_SETTINGS } from "./sample-data";
import { isSpotifyPath } from "./spotify";
import type { Settings, WorkspaceData } from "./types";

const subtask = z.object({ id: z.string(), text: z.string(), completed: z.boolean() });
const task = z.object({
  id: z.string(),
  pageId: z.string().nullable(),
  title: z.string(),
  emoji: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.string().nullable(),
  energyLevel: z.enum(["low", "medium", "high"]),
  tags: z.array(z.string()),
  subtasks: z.array(subtask),
  notes: z.string(),
  isPinnedToday: z.boolean(),
  createdAt: z.string(),
  completedAt: z.string().nullable(),
});
const page = z.object({
  id: z.string(),
  title: z.string(),
  emojiIcon: z.string(),
  coverPattern: z.enum(["blush", "matcha", "lavender", "butter", "sky", "gingham", "dots", "matcha-dots"]),
  calloutNote: z.string(),
  order: z.number(),
  createdAt: z.string(),
});
const settings = z
  .object({
    theme: z.enum(["light", "dark"]),
    soundOn: z.boolean(),
    mood: z.enum(["focused", "chill", "productive", "sleepy"]),
    sidebarCollapsed: z.boolean(),
    viewMode: z.enum(["list", "kanban", "calendar"]),
    calloutOpen: z.record(z.string(), z.boolean()),
    // Only accept a real "kind/id" Spotify path so a tampered backup can't point the player elsewhere.
    spotifyUri: z.string().refine(isSpotifyPath),
  })
  .partial();

const backup = z.object({
  version: z.literal(1).optional(),
  pages: z.array(page),
  tasks: z.array(task),
  settings: settings.optional(),
});

/** Parse an exported backup; throws a friendly error when the file isn't a NUDGE backup. */
export function parseBackup(raw: string): WorkspaceData {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error("That file isn't valid JSON 🥺");
  }
  const res = backup.safeParse(json);
  if (!res.success) throw new Error("This doesn't look like a NUDGE backup 🥺");
  return {
    version: 1,
    pages: res.data.pages,
    tasks: res.data.tasks,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(Object.fromEntries(
        Object.entries(res.data.settings ?? {}).filter(([, v]) => v !== undefined),
      ) as Partial<Settings>),
    },
  };
}
