import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";

const MochiApp = lazy(() => import("@/components/mochi/MochiApp"));

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Your workspace · MochiTask" },
      { name: "description", content: "Your cozy MochiTask workspace with lists, boards, a calendar, a tea timer and lofi music." },
      { property: "og:title", content: "Your workspace · MochiTask" },
      { property: "og:description", content: "Pastel lists, boards and calendars with Mochi the cat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppPage,
});

export function Splash() {
  return (
    <div className="grid h-screen place-items-center bg-background">
      <div className="text-center font-display text-lg font-bold text-muted-foreground">🐾 Waking up Mochi…</div>
    </div>
  );
}

function AppPage() {
  const { user } = Route.useRouteContext();
  return (
    <Suspense fallback={<Splash />}>
      <MochiApp user={user} />
    </Suspense>
  );
}
