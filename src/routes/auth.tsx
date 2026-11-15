import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { MochiCat } from "@/components/mochi/MochiCat";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · MochiTask" },
      { name: "description", content: "Sign in to MochiTask with your Google account to open your cozy task workspace." },
      { property: "og:title", content: "Sign in · MochiTask" },
      { property: "og:description", content: "Your cozy task & habit workspace with Mochi the cat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/app", replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) void navigate({ to: "/app", replace: true });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const signIn = async () => {
    setBusy(true);
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setError("Google sign-in didn't finish. Please try again 🥺");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/app", replace: true });
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-6">
      <div className="cover-gingham pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70" />
      <div className="cover-dots pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-50" />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="relative w-full max-w-sm rounded-[2rem] border bg-card p-8 text-center shadow-pop"
      >
        <div className="mx-auto mb-4 grid size-24 place-items-center rounded-3xl bg-blush shadow-soft">
          <MochiCat pose="normal" size={72} />
        </div>
        <h1 className="font-display text-3xl font-bold">MochiTask</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your cozy little workspace for tasks, habits and tea breaks. Mochi saved you a seat 🍵
        </p>

        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className="google-btn squish mt-7 inline-flex w-full items-center justify-center rounded-full disabled:opacity-60"
        >
          <GoogleLogo />
          <span>{busy ? "Opening Google…" : "Continue with Google"}</span>
        </button>

        {error && <p className="mt-3 rounded-xl bg-blush px-3 py-2 text-xs font-semibold text-blush-foreground">{error}</p>}

        <div className="mt-6 flex justify-center gap-2 text-[11px] font-semibold text-muted-foreground">
          <span className="rounded-full bg-matcha px-2 py-0.5 text-matcha-foreground">🌸 Lists</span>
          <span className="rounded-full bg-lavender px-2 py-0.5 text-lavender-foreground">🗂️ Boards</span>
          <span className="rounded-full bg-butter px-2 py-0.5 text-butter-foreground">🎧 Lofi</span>
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">Your tasks stay private on this device.</p>
      </motion.div>
    </div>
  );
}
