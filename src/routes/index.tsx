import { lazy, Suspense } from "react";
import { createFileRoute, ClientOnly } from "@tanstack/react-router";

// The workspace lives in this browser's storage, so it renders on the client only.
const MochiApp = lazy(() => import("@/components/mochi/MochiApp"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MochiTask — Cozy Task & Habit Workspace" },
      { name: "description", content: "A cozy, private, Notion-style task and habit workspace with Mochi the cat, a tea timer and pastel views." },
      { property: "og:title", content: "MochiTask — Cozy Task & Habit Workspace" },
      { property: "og:description", content: "Pastel lists, boards and calendars with a sleepy cat companion. Private and offline-friendly." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Splash() {
  return (
    <div className="grid h-screen place-items-center bg-background">
      <div className="text-center font-display text-lg font-bold text-muted-foreground">🐾 Waking up Mochi…</div>
    </div>
  );
}

function Index() {
  return (
    <ClientOnly fallback={<Splash />}>
      <Suspense fallback={<Splash />}>
        <MochiApp />
      </Suspense>
    </ClientOnly>
  );
}
