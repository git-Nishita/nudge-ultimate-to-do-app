import type { CoverPattern, Energy, Mood, Priority, SmartViewId, TaskStatus } from "./types";

export const STATUS_META: Record<TaskStatus, { label: string; emoji: string; pill: string }> = {
  todo: { label: "To Do", emoji: "🌱", pill: "bg-lavender text-lavender-foreground" },
  in_progress: { label: "In Progress", emoji: "🫖", pill: "bg-butter text-butter-foreground" },
  done: { label: "Done", emoji: "✨", pill: "bg-matcha text-matcha-foreground" },
};
export const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "done"];

export const PRIORITY_META: Record<Priority, { label: string; pill: string }> = {
  low: { label: "Low", pill: "bg-matcha text-matcha-foreground" },
  medium: { label: "Medium", pill: "bg-butter text-butter-foreground" },
  high: { label: "High", pill: "bg-blush text-blush-foreground" },
};
export const PRIORITY_ORDER: Priority[] = ["low", "medium", "high"];

export const ENERGY_META: Record<Energy, { label: string; emoji: string }> = {
  low: { label: "Low", emoji: "🍵" },
  medium: { label: "Medium", emoji: "🌸" },
  high: { label: "High", emoji: "⚡" },
};
export const ENERGY_ORDER: Energy[] = ["low", "medium", "high"];

export const MOOD_META: Record<Mood, { label: string; emoji: string }> = {
  focused: { label: "Focused", emoji: "🌸" },
  chill: { label: "Chill", emoji: "🍵" },
  productive: { label: "Productive", emoji: "⚡" },
  sleepy: { label: "Sleepy", emoji: "💤" },
};

export const SMART_VIEWS: { id: SmartViewId; label: string; emoji: string; badge: string }[] = [
  { id: "today", label: "Today's Focus", emoji: "⭐", badge: "bg-butter text-butter-foreground" },
  { id: "inbox", label: "Inbox", emoji: "📥", badge: "bg-sky text-sky-foreground" },
  { id: "upcoming", label: "Upcoming", emoji: "📅", badge: "bg-lavender text-lavender-foreground" },
  { id: "all", label: "All Tasks", emoji: "🗂️", badge: "bg-matcha text-matcha-foreground" },
];

export const SMART_VIEW_COVER: Record<SmartViewId, CoverPattern> = {
  today: "butter",
  inbox: "sky",
  upcoming: "lavender",
  all: "matcha",
};

// Literal class names so Tailwind generates every cover utility.
export const COVER_CLASS: Record<CoverPattern, string> = {
  blush: "cover-blush",
  matcha: "cover-matcha",
  lavender: "cover-lavender",
  butter: "cover-butter",
  sky: "cover-sky",
  gingham: "cover-gingham",
  dots: "cover-dots",
  "matcha-dots": "cover-matcha-dots",
};
export const COVER_LABEL: Record<CoverPattern, string> = {
  blush: "Strawberry milk",
  matcha: "Matcha latte",
  lavender: "Lavender mist",
  butter: "Buttercream",
  sky: "Cloudy sky",
  gingham: "Picnic gingham",
  dots: "Lavender dots",
  "matcha-dots": "Matcha polka",
};

export const TAG_PALETTE = [
  "bg-blush text-blush-foreground",
  "bg-matcha text-matcha-foreground",
  "bg-lavender text-lavender-foreground",
  "bg-butter text-butter-foreground",
  "bg-sky text-sky-foreground",
  "bg-peach text-peach-foreground",
];

export function tagColor(tag: string): string {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) >>> 0;
  return TAG_PALETTE[h % TAG_PALETTE.length]!;
}

export const EMOJI_CHOICES = [
  "🌸", "🍵", "📚", "🛒", "✨", "🌱", "🍓", "🧸", "🎀", "☁️", "🌙", "⭐",
  "🐱", "🐰", "🦊", "🐻", "🍰", "🍡", "🧁", "🍑", "🌷", "🌼", "🍀", "🌈",
  "💼", "🎨", "🎧", "📝", "💡", "🏡", "🧘", "🏃", "💪", "🎮", "✈️", "💌",
  "🗂️", "📅", "🔖", "🧺", "🪴", "🕯️", "🎁", "💖", "🫖", "🧋", "🍙", "🌻",
];

export const CELEBRATE_COPY = [
  "You did it! ✨",
  "Mochi is so proud of you 🐾",
  "One less thing — sparkle! 🌟",
  "Tiny win, big glow 💖",
  "Checked off & cozy 🍓",
];
export const ALL_CLEAR_COPY = "All clear—time for iced matcha! 🍵";
