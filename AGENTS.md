<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

<!-- AGENT-MEMORY:BEGIN -->
- App state lives in a zustand store persisted to localStorage (`src/lib/mochi/store.ts`); no backend — the app must stay private and offline-friendly.
- The workspace UI is lazy-loaded inside `<ClientOnly>` on `/` because it reads browser storage; never render it during SSR.
- View-filter rules (Today/Inbox/Upcoming) live as pure functions in `src/lib/mochi/selectors.ts` and are covered by `src/test/mochi-rules.test.ts`.
- Side effects of completing a task (chime, confetti, toast, mascot) go through `src/lib/mochi/effects.ts`, not the store.
- Installability is manifest-only (`public/manifest.webmanifest`); no service worker yet.
- `package.json` `overrides` pins patched versions of framework sub-dependencies (seroval, js-yaml, source-map-js); re-run the dependency scan before removing any, since they close known advisories.
<!-- AGENT-MEMORY:END -->
