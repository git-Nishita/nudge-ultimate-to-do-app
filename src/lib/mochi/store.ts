import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  CoverPattern,
  Page,
  Selection,
  Settings,
  Subtask,
  Task,
  TaskStatus,
  WorkspaceData,
} from "./types";
import { createSampleData } from "./sample-data";
import { uid } from "./id";

export const STORAGE_KEY = "mochitask-workspace";

interface UIState {
  selection: Selection;
  openTaskId: string | null;
  paletteOpen: boolean;
  settingsOpen: boolean;
  celebrateAt: number;
  quickAddFocusAt: number;
  lofiOpen: boolean;
}

interface Actions {
  select: (sel: Selection) => void;
  openTask: (id: string | null) => void;
  setPaletteOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  celebrate: () => void;
  focusQuickAdd: () => void;
  setLofiOpen: (open: boolean) => void;

  addTask: (t: Partial<Task> & { title: string }) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  setStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => string | null;

  addSubtask: (taskId: string, text: string) => void;
  updateSubtask: (taskId: string, subId: string, patch: Partial<Subtask>) => void;
  deleteSubtask: (taskId: string, subId: string) => void;
  reorderSubtasks: (taskId: string, subtasks: Subtask[]) => void;

  addPage: (p: { title: string; emojiIcon: string; coverPattern?: CoverPattern }) => string;
  updatePage: (id: string, patch: Partial<Page>) => void;
  deletePage: (id: string) => void;
  reorderPages: (pages: Page[]) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  importData: (data: WorkspaceData) => void;
  resetToSample: () => void;
}

export type MochiState = WorkspaceData & UIState & Actions;

const COVERS: CoverPattern[] = ["blush", "matcha", "lavender", "butter", "sky", "gingham", "dots", "matcha-dots"];

/** Status change bookkeeping: completedAt is stamped on done and cleared otherwise. */
export function applyStatus(task: Task, status: TaskStatus, now: Date = new Date()): Task {
  if (task.status === status) return task;
  return { ...task, status, completedAt: status === "done" ? now.toISOString() : null };
}

export const useMochi = create<MochiState>()(
  persist(
    (set, get) => ({
      ...createSampleData(),
      selection: { kind: "smart", id: "today" },
      openTaskId: null,
      paletteOpen: false,
      settingsOpen: false,
      celebrateAt: 0,
      quickAddFocusAt: 0,
      lofiOpen: false,

      select: (selection) => set({ selection }),
      openTask: (openTaskId) => set({ openTaskId }),
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      celebrate: () => set({ celebrateAt: Date.now() }),
      focusQuickAdd: () => set({ quickAddFocusAt: Date.now() }),
      setLofiOpen: (lofiOpen) => set({ lofiOpen }),

      addTask: (t) => {
        const id = uid("task");
        const task: Task = {
          id,
          pageId: null,
          status: "todo",
          priority: "medium",
          dueDate: null,
          energyLevel: "medium",
          tags: [],
          subtasks: [],
          notes: "",
          isPinnedToday: false,
          createdAt: new Date().toISOString(),
          completedAt: null,
          ...t,
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        return id;
      },
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            const { status, ...rest } = patch;
            const next = { ...t, ...rest };
            return status ? applyStatus(next, status) : next;
          }),
        })),
      setStatus: (id, status) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? applyStatus(t, status) : t)) })),
      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          openTaskId: s.openTaskId === id ? null : s.openTaskId,
        })),
      duplicateTask: (id) => {
        const src = get().tasks.find((t) => t.id === id);
        if (!src) return null;
        const copy: Task = {
          ...src,
          id: uid("task"),
          title: `${src.title} (copy)`,
          status: "todo",
          completedAt: null,
          createdAt: new Date().toISOString(),
          subtasks: src.subtasks.map((st) => ({ ...st, id: uid("st"), completed: false })),
        };
        set((s) => {
          const idx = s.tasks.findIndex((t) => t.id === id);
          const tasks = [...s.tasks];
          tasks.splice(idx + 1, 0, copy);
          return { tasks };
        });
        return copy.id;
      },

      addSubtask: (taskId, text) =>
        get().updateTask(taskId, {
          subtasks: [
            ...(get().tasks.find((t) => t.id === taskId)?.subtasks ?? []),
            { id: uid("st"), text, completed: false },
          ],
        }),
      updateSubtask: (taskId, subId, patch) => {
        const t = get().tasks.find((x) => x.id === taskId);
        if (!t) return;
        get().updateTask(taskId, {
          subtasks: t.subtasks.map((st) => (st.id === subId ? { ...st, ...patch } : st)),
        });
      },
      deleteSubtask: (taskId, subId) => {
        const t = get().tasks.find((x) => x.id === taskId);
        if (!t) return;
        get().updateTask(taskId, { subtasks: t.subtasks.filter((st) => st.id !== subId) });
      },
      reorderSubtasks: (taskId, subtasks) => get().updateTask(taskId, { subtasks }),

      addPage: ({ title, emojiIcon, coverPattern }) => {
        const id = uid("page");
        const pages = get().pages;
        const page: Page = {
          id,
          title,
          emojiIcon,
          coverPattern: coverPattern ?? COVERS[pages.length % COVERS.length]!,
          calloutNote: "A fresh little space. What would make today feel lovely? 🌷",
          order: pages.length ? Math.max(...pages.map((p) => p.order)) + 1 : 0,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ pages: [...s.pages, page], selection: { kind: "page", id } }));
        return id;
      },
      updatePage: (id, patch) =>
        set((s) => ({ pages: s.pages.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      // Deleting a page keeps its tasks safe by moving them to the Inbox.
      deletePage: (id) =>
        set((s) => ({
          pages: s.pages.filter((p) => p.id !== id),
          tasks: s.tasks.map((t) => (t.pageId === id ? { ...t, pageId: null } : t)),
          selection:
            s.selection.kind === "page" && s.selection.id === id
              ? { kind: "smart", id: "inbox" }
              : s.selection,
        })),
      reorderPages: (pages) => set({ pages: pages.map((p, i) => ({ ...p, order: i })) }),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      importData: (data) =>
        set({
          pages: data.pages,
          tasks: data.tasks,
          settings: data.settings,
          selection: { kind: "smart", id: "today" },
          openTaskId: null,
        }),
      resetToSample: () => {
        const theme = get().settings.theme;
        const fresh = createSampleData();
        set({
          ...fresh,
          settings: { ...fresh.settings, theme },
          selection: { kind: "smart", id: "today" },
          openTaskId: null,
        });
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Hydrated per signed-in user by loadWorkspaceFor().
      skipHydration: true,
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<MochiState>;
        return { ...current, ...p, settings: { ...current.settings, ...(p.settings ?? {}) } };
      },
      partialize: (s) => ({
        version: s.version,
        pages: s.pages,
        tasks: s.tasks,
        settings: s.settings,
        selection: s.selection,
      }),
    },
  ),
);

/**
 * Point the store at this user's own saved workspace on this device.
 * Tasks saved before sign-in existed are adopted by the first account that signs in.
 */
export async function loadWorkspaceFor(userId: string): Promise<void> {
  const key = `${STORAGE_KEY}:${userId}`;
  const legacy = localStorage.getItem(STORAGE_KEY);
  if (!localStorage.getItem(key) && legacy) {
    localStorage.setItem(key, legacy);
    localStorage.removeItem(STORAGE_KEY);
  }
  useMochi.persist.setOptions({ name: key });
  if (localStorage.getItem(key)) {
    await useMochi.persist.rehydrate();
  } else {
    useMochi.getState().resetToSample();
  }
}

export function exportBackup(): string {
  const { pages, tasks, settings } = useMochi.getState();
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), pages, tasks, settings }, null, 2);
}
