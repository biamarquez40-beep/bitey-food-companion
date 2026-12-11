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

## Account
- Account deletion runs in a `requireSupabaseAuth` server function that deletes the user's own rows and photos first, then uses the admin client only for `auth.admin.deleteUser`; why: the admin client must never do work the user's own session can do.

## Live updates
- `useLiveSync` (mounted in AppShell) subscribes to the signed-in user's meal, water and profile changes and invalidates the matching query keys; why: every screen stays in sync with other devices without per-page subscriptions.

## Loading
- Use the shared shimmer Skeleton primitive and layout-specific Skeletons for initial reads and route pending states; keep existing content visible during background refreshes to prevent flicker.

## Meal scanning
- Keep photo capture and review in the authenticated Scan route, with pure client-safe helpers for portion scaling and matched nutrition; why: the recognition function identifies foods while nutrition must come from verified records.
