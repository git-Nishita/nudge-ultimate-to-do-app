export type TaskStatus = "todo" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high";
export type Energy = "low" | "medium" | "high";
export type Mood = "focused" | "chill" | "productive" | "sleepy";
export type ThemeMode = "light" | "dark";
export type ViewMode = "list" | "kanban" | "calendar";
export type SmartViewId = "today" | "inbox" | "upcoming" | "all";

export type CoverPattern =
  | "blush"
  | "matcha"
  | "lavender"
  | "butter"
  | "sky"
  | "gingham"
  | "dots"
  | "matcha-dots";

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  pageId: string | null;
  title: string;
  emoji?: string | undefined;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null; // yyyy-MM-dd
  energyLevel: Energy;
  tags: string[];
  subtasks: Subtask[];
  notes: string;
  isPinnedToday: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface Page {
  id: string;
  title: string;
  emojiIcon: string;
  coverPattern: CoverPattern;
  calloutNote: string;
  order: number;
  createdAt: string;
}

export interface Settings {
  theme: ThemeMode;
  soundOn: boolean;
  mood: Mood;
  sidebarCollapsed: boolean;
  viewMode: ViewMode;
  calloutOpen: Record<string, boolean>;
  spotifyUri: string;
}

export type Selection = { kind: "smart"; id: SmartViewId } | { kind: "page"; id: string };

export interface WorkspaceData {
  version: 1;
  pages: Page[];
  tasks: Task[];
  settings: Settings;
}
