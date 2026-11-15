import type { Page, Settings, Task, WorkspaceData } from "./types";
import { plusDaysISO, todayISO } from "./dates";

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  soundOn: true,
  mood: "focused",
  sidebarCollapsed: false,
  viewMode: "list",
  calloutOpen: {},
  spotifyUri: "playlist/37i9dQZF1DWWQRwui0ExPn",
};

/** Built fresh on every call so due dates stay relative to "now". */
export function createSampleData(now: Date = new Date()): WorkspaceData {
  const created = now.toISOString();
  const d = (n: number) => plusDaysISO(n, now);
  const pages: Page[] = [
    {
      id: "page_routines",
      title: "Personal Routines",
      emojiIcon: "🌸",
      coverPattern: "blush",
      calloutNote: "Small steps, soft heart. You don't have to do everything today — just the next tiny thing. 🌷",
      order: 0,
      createdAt: created,
    },
    {
      id: "page_study",
      title: "Study & Deep Work",
      emojiIcon: "📚",
      coverPattern: "dots",
      calloutNote: "Phone in the other room, tea within reach, one tab at a time. 📖",
      order: 1,
      createdAt: created,
    },
    {
      id: "page_wishlist",
      title: "Wishlist & Errands",
      emojiIcon: "🛒",
      coverPattern: "gingham",
      calloutNote: "Treat yourself kindly — and remember the oat milk. 🥛",
      order: 2,
      createdAt: created,
    },
  ];

  const base = (t: Partial<Task> & Pick<Task, "id" | "title">): Task => ({
    pageId: null,
    status: "todo",
    priority: "medium",
    dueDate: null,
    energyLevel: "medium",
    tags: [],
    subtasks: [],
    notes: "",
    isPinnedToday: false,
    createdAt: created,
    completedAt: null,
    ...t,
  });

  const tasks: Task[] = [
    base({
      id: "task_morning",
      pageId: "page_routines",
      title: "Gentle morning routine",
      emoji: "☀️",
      priority: "medium",
      dueDate: d(0),
      energyLevel: "low",
      tags: ["self-care"],
      isPinnedToday: true,
      subtasks: [
        { id: "st_1", text: "Glass of water 💧", completed: true },
        { id: "st_2", text: "5 min stretch", completed: true },
        { id: "st_3", text: "Make the bed", completed: false },
        { id: "st_4", text: "Journal 3 lines", completed: false },
      ],
      notes:
        "# Morning flow\nStart slow. **No phone** for the first 20 minutes.\n\n- Open the curtains\n- Put the kettle on\n[x] Water first\n[ ] Write one intention\n\n> You're allowed to have a soft start. 🌤️",
    }),
    base({
      id: "task_plants",
      pageId: "page_routines",
      title: "Water the plant babies",
      emoji: "🪴",
      priority: "low",
      dueDate: d(0),
      energyLevel: "low",
      tags: ["home"],
    }),
    base({
      id: "task_yoga",
      pageId: "page_routines",
      title: "Evening yoga + skincare",
      emoji: "🧘",
      status: "in_progress",
      priority: "medium",
      dueDate: d(1),
      energyLevel: "medium",
      tags: ["self-care", "health"],
    }),
    base({
      id: "task_laundry",
      pageId: "page_routines",
      title: "Fold the cozy laundry pile",
      priority: "low",
      status: "done",
      completedAt: created,
      tags: ["home"],
    }),
    base({
      id: "task_essay",
      pageId: "page_study",
      title: "Draft essay intro",
      emoji: "📝",
      status: "in_progress",
      priority: "high",
      dueDate: d(0),
      energyLevel: "high",
      tags: ["writing", "uni"],
      subtasks: [
        { id: "st_5", text: "Outline 3 key points", completed: true },
        { id: "st_6", text: "Write hook sentence", completed: false },
        { id: "st_7", text: "Find 2 sources", completed: false },
      ],
      notes: "## Thesis idea\n*Cozy productivity* beats hustle culture.\n\n- Hook with a personal story\n- Keep it under 300 words",
    }),
    base({
      id: "task_flashcards",
      pageId: "page_study",
      title: "Review Japanese flashcards",
      emoji: "🍡",
      priority: "medium",
      dueDate: d(2),
      energyLevel: "low",
      tags: ["japanese"],
      subtasks: [
        { id: "st_8", text: "Hiragana deck", completed: true },
        { id: "st_9", text: "N5 vocab — 20 cards", completed: false },
      ],
    }),
    base({
      id: "task_readch",
      pageId: "page_study",
      title: "Read chapter 4 of Atomic Habits",
      priority: "low",
      dueDate: d(4),
      energyLevel: "medium",
      tags: ["reading"],
    }),
    base({
      id: "task_deck",
      pageId: "page_study",
      title: "Finish slide deck for study group",
      priority: "high",
      dueDate: d(6),
      energyLevel: "high",
      tags: ["uni"],
    }),
    base({
      id: "task_matcha",
      pageId: "page_wishlist",
      title: "Restock ceremonial matcha",
      emoji: "🍵",
      priority: "medium",
      dueDate: d(3),
      energyLevel: "low",
      tags: ["groceries"],
    }),
    base({
      id: "task_gift",
      pageId: "page_wishlist",
      title: "Birthday gift for Hana",
      emoji: "🎁",
      priority: "high",
      dueDate: d(5),
      energyLevel: "medium",
      tags: ["gifts"],
      subtasks: [
        { id: "st_10", text: "Pick a cute card", completed: false },
        { id: "st_11", text: "Wrap with ribbon 🎀", completed: false },
      ],
    }),
    base({
      id: "task_library",
      pageId: "page_wishlist",
      title: "Return library books",
      priority: "low",
      status: "done",
      completedAt: created,
      tags: ["errands"],
    }),
    base({
      id: "task_inbox1",
      title: "Reply to Mina about weekend picnic 🧺",
      priority: "medium",
      energyLevel: "low",
      tags: ["friends"],
    }),
    base({
      id: "task_inbox2",
      title: "Look up pottery class times",
      priority: "low",
      energyLevel: "medium",
      dueDate: d(8),
    }),
  ];

  return { version: 1, pages, tasks, settings: { ...DEFAULT_SETTINGS } };
}

export { todayISO };
