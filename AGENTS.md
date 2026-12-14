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

## Meow app rules
- Dashboard sign-in is the original demo (localStorage `lh_user`/`lh_profile` in src/lib/meow-session.ts); pages guard with `RequireUser`. Why: preserves source behavior, no real OAuth.
- Pages are built only from supplied reference evidence; dashboard sections without reference evidence remain disabled. Why: avoids guessing unseen interfaces.
- Colors measured from the reference live as tokens in src/styles.css :root. Why: single source for the dark theme.
- Public bios use the typed `/u/$username` route and shared URL helper for copied/QR links; browser-local demo profile data appears only on the matching username. Why: keeps navigation and displayed identity consistent without implying a shared account service.
- Media references use CDN asset pointers and public audio accepts a local file with native audio playback. Why: avoids hotlinking reference assets or pretending to play an unavailable recording.
