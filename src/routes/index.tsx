import { createFileRoute, redirect } from "@tanstack/react-router";

// "/" just forwards into the app; signed-out visitors land on the login page from there.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MochiTask — Cozy Task & Habit Workspace" },
      { name: "description", content: "A cozy Notion-style task and habit workspace with Mochi the cat, a tea timer and lofi music." },
      { property: "og:title", content: "MochiTask — Cozy Task & Habit Workspace" },
      { property: "og:description", content: "Pastel lists, boards and calendars with a sleepy cat companion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/app" });
  },
});
